import { atom, read, update } from 'claude-code'
import type { EngineInterface, On, RenderSurface } from 'claude-code'

import type { Everyone, Look, Scope, Shown } from '../types'
import { CAPS } from './caps'
import { cells, columnsFor, inked, ROWS } from './cells'
import type { Run, Style } from './cells'
import { favouritesNow, forgetLook, isSameEveryone, pickedNow, saveLook, SEASONAL, wearOn, wornByAll } from './closet'
import { drawSettings, listSettings } from './controls'
import { CREWS } from './crews'
import type { Crew } from './crews'
import { framed } from './framed'
import { wearInTerminal, wornInTerminal } from './hatstand'
import { dressPlace, standingNow } from './places'
import { drawLines, drawPlanner, listLines, listPlanner, planner } from './planner'
import { pictureOf } from './picture'
import { amongFolds, drawPlaybill, listPlaybill, marked, playbill } from './playbill'
import type { Playbill } from './playbill'
import { characterOf, hisCharacterOf } from './characters'
import { BLUE, body, CLAY, eyes, GOLD, GREEN, HEIGHT, INK, LEFT, legs, miniEyes, paint, pick, r, RED, stub } from './pixels'
import type { Part } from './pixels'
import { coarseEyes, coarseMini, MINI_TOP, miniLegs, ownHat, worn } from './minis'
import { lookAtOwn, ownNow } from './own'
import { folderOf, HIS, ownPack, packOfTeam, packOfThing } from './packs'
import type { Pack } from './packs'
import { asChanged, isAsItWas } from './shelf'
import { SHELVES } from './reels'
import { frame, INSTEAD_AT } from './scenes'
import { BESIDE, drawScopes, editedFrom, listScopes, PANEL, scopesOf } from './scopes'
import { finder, sorted } from './search'
import type { Finds } from './search'
import { settingsNow } from './settings'
import type { Settings } from './settings'
import { asYours, drawMarketplace, drawStall, gone, isOwn, listStall, stallFor } from './stall'
import { styleHere, terminal } from './terminal'
import { isSince } from './version'
import { dressOver, scheduledNow } from './timetable'
import { dress, sew, timesFitted, WARDROBE } from './wardrobe'

/**
 * His wardrobe, a pane beside the chat. It has three sides. The first is what they wear: the whole team as it is now, and under
 * that everything there is to put on, for all of them or for the one who is selected, one pack at a time. The next is what he does, with a tick for
 * each of his animations. The last is everything else there is to set, such as how many of the minis may be about, whether he
 * always moves, and how often he does things.
 *
 * In a terminal everyone wears one thing at most, from a short list of its own. So there are no tabs or packs, no favourites, nothing
 * to schedule, and the same for all sessions.
 */

const PANE = 'wardrobe'
/**
 * Opens it, and answers whether there was anywhere to. Open already, it only comes to the front. In a terminal it takes the
 * keys, unless there is something in the message box, and Escape closes it. All of it is twelve rows there, and Claude Code
 * leaves him room on top of it.
 */
export async function openWardrobe($: EngineInterface): Promise<boolean> {
  void lookAtOwn($).catch(() => undefined)
  // It always opens at Basic, and whatever was looked for last time is done with.
  const { search, pack } = await read($, shown)
  if (search?.typed || pack !== undefined) await update($, shown, ({ pack: _, ...before }) => ({ ...before, ...(before.search?.typed && cleared(before)) }))
  const { isPlaced } = await $.ui.open({ id: PANE, title: 'Clawd’s wardrobe', ...(terminal.isHere ? { columns: 40, rows: 12, focus: true, closeOnEscape: true } : { columns: 72 }) })

  return isPlaced
}

// ---- What they have on ----

const NOBODY: Everyone = { him: {}, minis: [{}, {}, {}, {}, {}] }
/**
 * Has them wear something else, worked out from what they have on by then and not from what was drawn. A single thing that is
 * put on over a scheduled look goes again with that look, and isn't added to what was picked before. The hat of the season,
 * which nobody picked, goes with the first thing that is picked or taken off, unless that is this very hat.
 */
async function changeAll($: EngineInterface, how: (now: Everyone) => Everyone, isThing: boolean): Promise<void> {
  const [now, own, scheduled] = await Promise.all([wornByAll($), pickedNow($), scheduledNow($)])
  const next = how(now)
  if (own.isUnpicked === true && scheduled === undefined) return wearOn($, next.him.hat === SEASONAL.him.hat ? how(own) : next)
  const isOwn = (who: number): boolean => idOf(lookOf(now, who)) === idOf(lookOf(own, who))
  const picked = isThing ? SEATS.reduce((all, who) => (isOwn(who) ? withLook(all, who, lookOf(next, who)) : all), own) : how(own)
  const isChoice = !isSameEveryone(picked, own) || (own.isUnpicked === true && !isThing)
  if (!isChoice && !isSameEveryone(picked, next)) await dressOver($, next)
  else await wearOn($, picked, next)
}

/** What was picked for a folder or a session. Until something is, they have on there what they wear in all sessions. */
async function wornFor($: EngineInterface, scope: Scope, isTerminal: boolean): Promise<Everyone> {
  if (isTerminal) return wornInTerminal($)

  return (scope === 'all' ? undefined : (await standingNow($))[scope]?.everyone) ?? wornByAll($)
}
/** The same for whichever sessions they are being dressed for. */
async function change($: EngineInterface, isTerminal: boolean, scope: Scope, how: (now: Everyone) => Everyone, isThing = false): Promise<void> {
  if (isTerminal) await wearInTerminal($, how)
  else if (scope === 'all') await changeAll($, how, isThing)
  else await dressPlace($, scope, how(await wornFor($, scope, false)))
}

type Slot = keyof Look
/** Every single thing by slot, in the order it hangs in. */
export const RACKS: { readonly [slot in Slot]-?: { readonly [id: string]: { readonly name: string } } } = WARDROBE
const SLOTS = ['hat', 'clothes', 'accessory', 'character'] as const
/** What there is of a look. Something kept by another version may not be there any more. */
const partsOf = (look: Look): { slot: Slot; id: string; name: string }[] =>
  SLOTS.flatMap((slot, i) => {
    const id = look[slot] ?? ''
    // One costume in more than one slot is still one.
    if (isOwn(id) && SLOTS.slice(0, i).some(other => look[other] === id)) return []
    const thing = Object.hasOwn(RACKS[slot], id) ? RACKS[slot][id] : undefined

    return thing !== undefined ? [{ slot, id, name: thing.name }] : isOwn(id) ? [{ slot, id, name: gone(id) }] : []
  })
const namesOf = (look: Look): string[] => partsOf(look).map(({ name }) => name)
/** The same for two that are the same, whatever order they were put on in. */
const idOf = ({ hat = '', clothes = '', accessory = '', character }: Look): string => [hat, clothes, accessory, ...(character === undefined ? [] : [character])].join('.')
const idOfAll = ({ him, minis }: Everyone): string => [him, ...minis].map(idOf).join('/')
const NOTHING = idOf({})

/** Who is being dressed: him, or the mini with this number, from 1. */
const lookOf = ({ him, minis }: Everyone, who: number): Look => (who === 0 ? him : (minis[who - 1] ?? {}))
const SEATS = [0, 1, 2, 3, 4, 5]
const titleOf = (who: number): string => (who === 0 ? 'Clawd' : `Mini ${who}`)
const withLook = ({ him, minis }: Everyone, who: number, look: Look): Everyone => {
  const [a, b, c, d, e] = minis.map((one, i) => (i === who - 1 ? look : one))

  return { him: who === 0 ? look : him, minis: [a ?? {}, b ?? {}, c ?? {}, d ?? {}, e ?? {}] }
}
/** A look with this in its slot instead of what was there, or without it if it is what was there. */
const withThis = (look: Look, slot: Slot, id: string): Look => {
  const { [slot]: before, ...others } = look
  // Whoever is a character wears nothing, and whoever puts something on is a mini again.
  const { character: _, ...rest } = slot === 'character' ? {} : (others as Look)

  return before === id ? rest : { ...rest, [slot]: id }
}

// ---- Their pictures ----

/** Him, standing, with this on. */
const standing = (look: Look): readonly Part[] => {
  Object.assign(paint, { parts: [], origin: LEFT, drop: 0, isBlinking: false, window: undefined, into: 1, lean: 0, shrug: 0, turned: 0 })
  const instead = hisCharacterOf(look)
  if (instead !== undefined) {
    instead.draw(INSTEAD_AT, HEIGHT)
    return paint.parts
  }
  dress(look)
  legs(12, 44)
  stub(8, 36)
  stub(35, 36, true)
  body(12, 28)
  eyes(16, 32, 'open', 14)
  sew()
  dress()

  return paint.parts
}
/** Where the middle of his feet is in what is drawn of him, and how far around that anything of his can be. */
const [FEET_X, FEET_Y, REACH, TALL] = [36, 48, 26, 40]
/** Someone, drawn around the middle of the feet, and how far he goes to either side and up. */
type Figure = { shapes: string; wide: number; high: number }

/**
 * What was drawn, in as few shapes as there are: one for each color, of only what shows of it. Everything is drawn in halves
 * of his pixels, so that is what it is worked out in.
 */
const figureOf = (parts: readonly Part[], feet = FEET_X, reach = REACH, tall = TALL): Figure => {
  const [across, down] = [reach * 4, tall * 2]
  const inks = ['']
  const dots = new Uint8Array(across * down)
  for (const [x, y, w, h, color] of parts) {
    let ink = inks.indexOf(color)
    if (ink === -1) ink = inks.push(color) - 1
    const [left, top] = [(x - feet + reach) * 2, (y - FEET_Y + tall) * 2]
    const [from, to, end] = [Math.max(0, left), Math.min(across, left + w * 2), Math.min(down, top + h * 2)]
    if (from < to) for (let j = Math.max(0, top); j < end; j++) dots.fill(ink, j * across + from, j * across + to)
  }
  const shapes = inks.map(() => '')
  // The same run in one row after another is one piece. Each is known by its two ends and its color, and has the row it began in.
  let above = new Map<number, number>()
  for (let j = 0; j <= down; j++) {
    const here = new Map<number, number>()
    for (let i = 0, end = 0; j < down && i < across; i = end) {
      const ink = dots[j * across + i] ?? 0
      for (end = i + 1; end < across && dots[j * across + end] === ink; ) end += 1
      const run = (i * 1024 + end) * 256 + ink
      if (ink > 0) here.set(run, above.get(run) ?? j)
    }
    above.forEach((from, run) => {
      const [left, wide] = [run >> 18, ((run >> 8) & 1023) - (run >> 18)]
      if (!here.has(run)) shapes[run & 255] += `M${left - reach * 2} ${from - tall * 2}h${wide}v${j - from}h-${wide}z`
    })
    above = here
  }

  return {
    shapes: shapes.map((shape, ink) => (shape === '' ? '' : `<path fill="${inks[ink]}" d="${shape}"/>`)).join(''),
    wide: Math.max(...parts.map(([x, , w]) => Math.max(feet - x, x + w - feet))),
    high: Math.max(...parts.map(([, y]) => FEET_Y - y)),
  }
}

/** Everyone in every look, worked out the first time it is shown. */
const drawn = new Map<string, Figure>()
const MOST_DRAWN = 600
let drawnWith = 0
const once = (key: string, draw: () => Figure): Figure => {
  // Something of one's own may look different by now.
  if (drawnWith !== timesFitted()) drawn.clear()
  drawnWith = timesFitted()
  const before = drawn.get(key)
  if (before !== undefined) return before
  if (drawn.size >= MOST_DRAWN) drawn.clear()
  const figure = draw()
  drawn.set(key, figure)

  return figure
}
const himIn = (look: Look): Figure => once(idOf(look), () => figureOf(standing(look)))
/** A mini, standing, at its real size, with its own left side at `origin`. In a terminal it has to begin with a character, a pixel further on. */
const miniStanding = (look: Look, who: number, origin = 0): readonly Part[] => {
  Object.assign(paint, { parts: [], origin, drop: 0, isBlinking: false, window: undefined, into: 1, lean: 0, shrug: 0, turned: 0 })
  const has = worn(look)
  if (has?.character !== undefined) {
    has.character(0, FEET_Y)
    return paint.parts
  }
  const color = pick([GOLD, GREEN, BLUE, RED, '#ee8fb4'], who - 1)
  if (paint.isCoarse) {
    coarseMini(MINI_TOP, color, has)
    coarseEyes(MINI_TOP, 'open')
    return paint.parts
  }
  miniLegs(0)
  ;[0, 12].forEach(x => {
    // Its left arm only just shows.
    r(x, 41, 2, 2, CLAY)
    has?.arm(x, 41, x > 0)
  })
  r(1, 37, 12, 9, CLAY)
  if (has === undefined) ownHat(1, 37, color)
  else has.body(1, 37, 46)
  has?.face(4, 39)
  miniEyes().forEach(x => r(x, 39, 1, 2, INK))

  return paint.parts
}
const miniIn = (look: Look, who: number): Figure => once(`mini/${idOf(look) === NOTHING ? who : idOf(look)}`, () => figureOf(miniStanding(look, who), 7))
/** What is drawn, in characters, for a terminal. Nothing of him reaches the top row. */
const inCharacters = (draw: () => readonly Part[], style: Style): Run[][] => {
  Object.assign(paint, { isCoarse: true, isCoarsest: style === 'quarters' })
  const parts = draw()
  Object.assign(paint, { isCoarse: false, isCoarsest: false })

  return cells(parts, 0, style, terminal.isPlain).slice(1)
}
/** Him at a computer, which looks quite different made of one thing or the other. Just standing there he may not. */
const atWork = (): readonly Part[] => frame('code', 45, 0, { act: 'code', t: 45 }, undefined, 0, undefined, false, { isResting: true })

type Picture = { source: string; width: number; height: number }
/** Part of a drawing, in his pixels from the middle of his feet, and how large each of those is on the screen. */
type View = readonly [x: number, y: number, w: number, h: number]
const svgOf = (shapes: string, [x, y, w, h]: View, size: number): Picture => ({
  source: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[x, y, w, h].map(n => Math.round(n * 200) / 100).join(' ')}" shape-rendering="crispEdges">${shapes}</svg>`,
  width: Math.round(w * size),
  height: Math.round(h * size),
})
/** His hats need his head, his clothes the rest of him, and a whole look all of him. */
const HEAD: View = [-18, -31, 36, 24]
const REST: View = [-18, -21, 36, 21]
const ALL: View = [-18, -31.5, 36, 31.5]
/** On most screens each of his pixels then comes out as a whole number of theirs. */
const CARD_SIZE = 8 / 3
/** Whoever reaches out of a view is seen from this much further away, in a picture as large. */
const FURTHER = 4 / 3
/** One of them alone. A mini is shown at twice its size, so that it fills the same place, but for being a little taller. */
const alone = (who: number, look: Look, [x, top, w, down]: View, size: number): Picture => {
  const { shapes, wide, high } = who === 0 ? himIn(look) : miniIn(look, who)
  const [scale, more] = who === 0 ? [1, 0] : [2, 2]
  const [y, h] = [top - more, down + more]
  const by = (wide * scale > w / 2 || high * scale > -y ? FURTHER : 1) / scale

  return svgOf(shapes, [x * by, y * by, w * by, h * by], size / by)
}

/** All six: him, and his minis in front of him, the first of them on the right, as that is the one next to him in the app. */
const ROOM = 17
const PHOTO: View = [-44, -31.5, 88, 47.5]
const photoOf = ({ him, minis }: Everyone, size: number): Picture =>
  svgOf(`${himIn(him).shapes}${minis.map((look, i) => `<g transform="translate(${(2 - i) * ROOM * 2} 32)">${miniIn(look, i + 1).shapes}</g>`).join('')}`, PHOTO, size)

// ---- What hangs in it ----

const TABS = [
  ['favourites', 'Favourites'],
  ['crews', 'Teams'],
  ['sets', 'Sets'],
  ['hat', 'Hats'],
  ['clothes', 'Clothes'],
  ['accessory', 'Accessories'],
  ['character', 'Characters'],
  ['schedule', 'Schedule'],
] as const
/** On these there are whole teams, so all six of them are being dressed, and on the others only the one who is selected. */
const forAll = (tab: Shown['tab']): boolean => tab === 'favourites' || tab === 'crews' || tab === 'schedule'
/** The only pack in a terminal. */
const HERE: Pack = { id: 'terminal', name: 'Terminal' }
/** The teams in this pack, and what hangs in it. */
const teamsIn = (pack: string): [id: string, Crew][] =>
  Object.entries(CREWS)
    .filter(([id]) => packOfTeam(id) === pack && isAsItWas('team', id))
    .map(([id, { him, minis: [a, b, c, d, e], ...crew }]) => [id, { ...crew, him: asChanged(him), minis: [asChanged(a), asChanged(b), asChanged(c), asChanged(d), asChanged(e)] }])
const thingsIn = (slot: Slot, pack: string): [id: string, { readonly name: string }][] =>
  pack === HERE.id ? (slot === 'hat' ? Object.entries(CAPS).filter(([id]) => isAsItWas('hat', id)) : []) : Object.entries(RACKS[slot]).filter(([id]) => packOfThing(slot, id) === pack && isAsItWas(slot, id))
const titleFor = (tab: Shown['tab']): string => TABS.find(([id]) => id === tab)?.[1] ?? ''
const shown = atom({ plugin: 'busy-clawd', key: 'window' } as const, { tab: 'crews', who: 0 } as Shown)

/** Nothing is looked for any more. What was typed is only gone from the field if that is another one. */
const cleared = ({ search }: Shown): Pick<Shown, 'search'> => ({ search: { typed: '', round: (search?.round ?? 0) + 1 } })

type Card = { key: string; name: string; also?: string | undefined; isOn: boolean; picture: () => Picture; wear: (now: Everyone) => Everyone; isThing?: boolean }
const crewCard = (key: string, name: string, { him, minis }: Everyone, now: Everyone, size: number): Card => ({
  key,
  name,
  isOn: idOfAll({ him, minis }) === idOfAll(now),
  picture: () => photoOf({ him, minis }, size),
  wear: () => ({ him, minis }),
})
/** The team that they are, if they are one. */
const teamOf = (everyone: Everyone): { id: string; name: string } | undefined => Object.entries(CREWS).flatMap(([id, crew]) => (idOfAll(crew) === idOfAll(everyone) ? [{ id, name: asYours(id, crew.name) }] : []))[0]
/** What a saved look is called: the crew it is, or else what he has on. */
const nameOf = (everyone: Everyone): string =>
  idOfAll(everyone) === idOfAll(NOBODY)
    ? 'Nothing on'
    : (teamOf(everyone)?.name ?? (namesOf(everyone.him).slice(0, 2).join(', ') || 'Just the minis'))
/** Every different look in the crews of a pack for him or for a mini, and each costume of its own. A crew whose minis aren't all alike has its number on each. */
const setsFor = (who: number, pack: string): { key: string; name: string; also?: string | undefined; look: Look }[] => {
  const isHis = pack === HERE.id || folderOf(pack) === null
  const seen = new Set<string>()
  const isNew = (look: Look): boolean => !seen.has(idOf(look)) && seen.add(idOf(look)) !== undefined
  // A costume is in every slot that it has something for.
  const costumes = isHis ? [] : [...new Map(SLOTS.flatMap(slot => thingsIn(slot, pack)))].flatMap(([id, { name }]) => {
    const slots = SLOTS.filter(slot => Object.hasOwn(RACKS[slot], id))
    const look: Look = Object.fromEntries(slots.map(slot => [slot, id]))

    return slots.length > 1 && isNew(look) ? [{ key: `set-${id}`, name, look }] : []
  })

  return costumes.concat(teamsIn(pack).flatMap(([id, { name, also, him, minis }]) => {
    // Whoever has nothing on in a team of somebody's own wears something whose file isn't there.
    const looks = (who === 0 ? [him] : minis).filter(look => (isHis || idOf(look) !== NOTHING) && isNew(look))

    return looks.map((look, i) => ({ key: `set-${id}${isHis ? '-' : '/'}${i}`, name: looks.length > 1 ? `${name} ${i + 1}` : name, also, look }))
  }))
}
/** Whether a character may take the place of whoever this is: his, or that of a mini. */
const mayBe = (id: string, who: number): boolean => (who === 0 ? hisCharacterOf : characterOf)({ character: id }) !== undefined
/** Whether a pack has characters for whoever is selected. */
const hasCharacters = (pack: string, who: number): boolean => thingsIn('character', pack).some(([id]) => mayBe(id, who))
/** Whose characters are shown. With him selected and none for him, but some for a mini, those are for the first of them rather than nothing at all. */
const whoFor = (tab: Shown['tab'], who: number, packs: readonly Pack[]): number => (tab === 'character' && who === 0 && !packs.some(({ id }) => hasCharacters(id, 0)) && packs.some(({ id }) => hasCharacters(id, 1)) ? 1 : who)
const cardsOf = (now: Everyone, favourites: readonly Everyone[], { tab, who }: Pick<Shown, 'tab' | 'who'>, pack: string, photoSize: number): Card[] => {
  if (tab === 'favourites') return favourites.map(one => crewCard(`saved-${idOfAll(one)}`, nameOf(one), one, now, photoSize))
  if (tab === 'schedule') return []
  if (tab === 'crews') return teamsIn(pack).map(([id, crew]) => ({ ...crewCard(`crew-${id}`, crew.name, crew, now, photoSize), also: crew.also }))
  const look = lookOf(now, who)
  if (tab === 'sets')
    return setsFor(who, pack).map(({ key, name, also, look: set }) => ({
      key,
      name,
      also,
      isOn: idOf(set) === idOf(look),
      picture: () => alone(who, set, ALL, CARD_SIZE),
      wear: before => withLook(before, who, set),
    }))

  // In a terminal some of what is somebody's own is only for him.
  const all = thingsIn(tab, pack).filter(([id]) => (tab === 'character' ? mayBe(id, who) : pack !== HERE.id || who === 0 || CAPS[id]?.onMini !== undefined))

  return all.map(([id, { name }]) => ({
    key: `${tab}-${id}`,
    name,
    isOn: look[tab] === id,
    picture: () => alone(who, { [tab]: id }, tab === 'hat' ? HEAD : tab === 'character' ? ALL : REST, CARD_SIZE),
    wear: before => withLook(before, who, withThis(lookOf(before, who), tab, id)),
    isThing: true,
  }))
}

// ---- What is looked for ----

/** Tabs with something to put on, and what each thing on them is also known as. */
const KINDS = [
  ['crews', 'team'],
  ['sets', 'set'],
  ['hat', 'hat'],
  ['clothes', 'clothes'],
  ['accessory', 'accessory'],
  ['character', 'character'],
] as const
/** So many cards of a kind are shown at most: whoever finds more hasn't looked for much yet. */
const MOST_FOUND = 24
type Found = { tab: Shown['tab']; title: string; cards: Card[]; more: number }
/** Everything to put on that is called this, from all packs, by the tab it is on. */
const foundIn = (finds: Finds, packs: readonly Pack[], now: Everyone, who: number, photoSize: number): Found[] =>
  KINDS.flatMap(([tab, word]) => {
    const all = packs.flatMap(({ id, name: pack }) => cardsOf(now, [], { tab, who }, id, photoSize).map(card => ({ ...card, name: `${card.name}${id === HERE.id || folderOf(id) === null ? '' : ` (${pack})`}`, says: [card.name, card.also, word, titleFor(tab), pack] })))
    const cards = sorted(all.filter(({ says }) => finds(...says)), ({ says: [name] }) => finds(name))

    return cards.length === 0 ? [] : [{ tab, title: titleFor(tab), cards: cards.slice(0, MOST_FOUND), more: Math.max(0, cards.length - MOST_FOUND) }]
  })

/** All that was found, wherever it is: tabs, things to wear, animations and settings. */
type Everything = { tabs: (typeof TABS)[number][]; costumes: Found[]; folds: Playbill; moreFolds: number; groups: Settings['groups']; isNothing: boolean }
async function findAll($: EngineInterface, finds: Finds, tabsHere: readonly (typeof TABS)[number][], packs: readonly Pack[], now: Everyone, who: number, photoSize: number, goTo: (kind: string) => Promise<unknown>, surface: RenderSurface): Promise<Everything> {
  const tabs = tabsHere.filter(([, title]) => finds(title))
  const costumes = foundIn(finds, packs, now, who, photoSize)
  const { folds, more: moreFolds } = amongFolds(await playbill($, SHELVES.map(({ kind }) => kind.id), goTo), finds, goTo, MOST_FOUND)
  const groups = (await settingsNow($, surface)).groups.flatMap(({ title, settings }) => {
    const its = settings.filter(one => finds(one.title, title, one.hint, 'setting', ...('choices' in one ? one.choices.map(({ name }) => name) : [])))

    return its.length === 0 ? [] : [{ title, settings: its }]
  })

  return { tabs, costumes, folds, moreFolds, groups, isNothing: [tabs, costumes, folds, groups].every(all => all.length === 0) }
}

// ---- The window ----

/** How wide a card is at least, with one of them on it or all six, and what is between two cards, in columns. */
const [ONE, SIX, SIX_NARROW, GAP] = [12.4, 21.6, 15, 0.75]
/** As many cards as fit next to each other, and how wide that makes each. A hair less than all there is, so none is pushed off. */
const cardWidth = (columns: number, least: number): number => {
  const many = Math.max(1, Math.floor((columns + GAP) / (least + GAP)))

  return Math.min(least * 1.6, Math.floor(((columns + GAP) / many - GAP) * 100 - 1) / 100)
}
/** A long name goes on two lines, broken as near its middle as it can be. */
const linesOf = (name: string, width: number): string[] => {
  if (name.length <= width * 1.3) return [name]
  const middle = name.length / 2
  const at = [...name.matchAll(/ /g)].map(({ index }) => index).sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0]

  return at === undefined ? [name] : [name.slice(0, at), name.slice(at + 1)]
}
const SIDES = [
  ['cosmetics', 'Cosmetics'],
  ['animations', 'Animations'],
  ['settings', 'Settings'],
] as const
/** Which of them is showing. There were only two once, and a session may still have it as it was put then. */
const sideOf = ({ side, isActing }: Shown): (typeof SIDES)[number][0] => SIDES.find(([id]) => id === side)?.[0] ?? (isActing === true ? 'animations' : 'cosmetics')
/** Under this many columns the team stands in two rows, and the first tab is only its star. */
const NARROW = 65
const CLEAR = '#00000000'

/** The first Claude Code whose buttons can have pictures in them. An older one would draw nothing at all. */
const PICTURES = [2, 1, 337] as const
const hasPictures = ($: EngineInterface): Promise<boolean> => isSince($, PICTURES)

/** Whether there is a field to type in. An older Claude Code may not have any. */
const hasField = (Input: unknown): boolean => Input !== undefined

/** Draws the window whenever it is open. */
export function hangWardrobe(on: On): void {
  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const view = await read($, shown)
    // Where they are being dressed for. Of a terminal there may be something to see elsewhere, such as on a phone.
    // As a picture he has all that he has in the app, listed for the keys of a terminal.
    const isTerminal = (e.surface === 'terminal' || terminal.isHere) && !terminal.isPictured
    const places = await standingNow($)
    const scope = isTerminal ? 'all' : editedFrom(places, view.scope)
    const now = await wornFor($, scope, isTerminal)
    const favourites = isTerminal ? [] : await favouritesNow($)
    const scopes = scopesOf($, places, scope, now, scope => update($, shown, before => ({ ...before, scope })))
    const { typed, round } = view.search ?? { typed: '', round: 0 }
    const finds = finder(typed)
    // What was found takes the place of all three sides, and whichever of them is gone to ends that.
    const side = finds === undefined ? sideOf(view) : undefined
    const mine = await ownNow($)
    const packs: readonly Pack[] = isTerminal ? [HERE] : [...HIS, ...mine.packs.map(({ id, name }) => ({ id: ownPack(id), name }))]
    const tabs = isTerminal ? TABS.filter(([id]) => id === 'hat') : TABS
    const tab = tabs.find(([id]) => id === view.tab)?.[0] ?? 'hat'
    // While something is looked for, whoever was selected stays that.
    const who = isTerminal || view.search?.typed ? view.who : whoFor(tab, view.who, packs)
    // He comes with no characters, so there it is only the packs that have some, or it would open with nothing on it.
    const offered = tab === 'character' ? packs.filter(({ id }) => hasCharacters(id, who)) : packs
    const pack = (offered.find(({ id }) => id === view.pack) ?? (tab === 'character' ? offered[0] : undefined))?.id ?? (isTerminal ? HERE.id : 'basic')
    const isForAll = finds === undefined && forAll(tab)
    const show = (next: Partial<Shown>) => () => update($, shown, before => ({ ...before, ...next }))
    const goTo = (next: Partial<Shown>) => () => update($, shown, before => ({ ...before, ...next, ...(typed !== '' && cleared(before)) }))
    // What is typed isn't handed back to the field: it has it already, and a letter that was typed since would be gone again.
    const lookFor = (typed: string) => update($, shown, before => ({ ...before, search: { typed: typed.slice(0, 200), round: before.search?.round ?? 0 } }))
    // Where everyone is selected, a click on one of them goes on to what there is for that one.
    const select = (one: number) => show({ who: one, ...((isForAll || (tab === 'character' && whoFor(tab, one, packs) !== one)) && { tab: 'sets' }) })
    const isSelected = (one: number): boolean => isForAll || one === who
    const look = lookOf(now, who)
    const isAnyoneDressed = [now.him, ...now.minis].some(one => idOf(one) !== NOTHING)
    const names = isForAll ? (isAnyoneDressed ? (teamOf(now)?.name ?? 'a mix') : 'nothing on') : namesOf(look).join(', ') || 'nothing on'
    const title = isForAll ? 'Everyone' : titleOf(who)
    const isUndressable = !isForAll && idOf(look) !== NOTHING
    const isSaved = favourites.some(one => idOfAll(one) === idOfAll(now))
    const undress = `Undress ${who === 0 ? 'Clawd' : `mini ${who}`}`
    const star = isSaved ? '★ Remove from favourites' : '☆ Save this look'
    const keepOrDrop = (): Promise<void> => (isSaved ? forgetLook($, now) : saveLook($, now))
    const columns = e.props.bodyColumns
    const isNarrow = columns < NARROW
    const cards = cardsOf(now, favourites, { tab, who }, pack, isNarrow ? 4 / 3 : 2)
    const isPlanning = tab === 'schedule'
    // What is saved or scheduled may be from any of them.
    const choice = isPlanning || tab === 'favourites' || offered.length <= 1 ? [] : offered.map(({ id, name }) => ({ key: `pack-${id}`, name, isShowing: id === pack, press: show({ pack: id }) }))
    const plans = await planner($, now, favourites, nameOf)
    // The schedule is for all sessions, so what it says of today only goes with those.
    const lines = scope === 'all' && !isTerminal ? plans.lines : []
    const undressAll = (): Promise<void> => (scope === 'all' && !isTerminal ? wearOn($, NOBODY) : change($, isTerminal, scope, () => NOBODY))
    const own = stallFor($, mine, side === 'animations' ? 'animations' : side !== 'cosmetics' ? undefined : tab === 'crews' ? 'teams' : isForAll ? undefined : 'costumes', isTerminal ? '' : folderOf(pack), e.surface)
    const none = tab === 'favourites' ? 'None yet. Dress them up and press ☆ Save this look.' : tab === 'character' ? `None yet for ${who === 0 ? 'Clawd' : 'a mini'}. A character takes ${who === 0 ? 'his' : 'its'} place. Ask Claude to make one for busy-clawd.` : `There are no ${titleFor(tab).toLowerCase()} in this collection.`
    const turnOver = (kind: string) => update($, shown, ({ open = [], ...before }) => ({ ...before, open: open.includes(kind) ? open.filter(one => one !== kind) : [...open, kind] }))
    const folds = side === 'animations' ? await playbill($, view.open ?? [], turnOver) : undefined
    const settings = side === 'settings' ? await settingsNow($, e.surface) : undefined
    const found = finds === undefined ? undefined : await findAll($, finds, tabs, packs, now, who, isNarrow ? 4 / 3 : 2, kind => goTo({ side: 'animations', open: [kind] })(), e.surface)
    const nothing = `Nothing is called “${typed.trim()}”.`
    const canHold = await hasPictures($)

    // They aren't drawn anywhere else, so there it is only lists.
    if (e.surface !== 'desktop' || !canHold) {
      const { Box, Button, Input, Text } = $.ui.resolve(e)
      const { isFocused, placement } = e.props
      const hasKeys = e.surface === 'terminal'
      const isInline = hasKeys && placement === 'inline'
      const keepOrUndress = (
        <Box {...(isInline ? { flexWrap: 'wrap', columnGap: 2 } : { flexDirection: 'column' })} marginTop={hasKeys ? 1 : 0}>
          {isAnyoneDressed && !isTerminal && <Button key="star" plain label={star} onPress={keepOrDrop} />}
          {/* In a terminal it stays when it is done, or a second Enter would undress everyone. */}
          {(hasKeys ? isAnyoneDressed && !isForAll : isUndressable) && <Button key="undress" plain label={undress} onPress={() => change($, isTerminal, scope, before => withLook(before, who, {}))} />}
          {isAnyoneDressed && <Button key="undress-all" plain label="Undress everyone" onPress={undressAll} />}
        </Box>
      )
      // Beside the chat it is in front of him, and there is room to show whom it dresses, or what he is made of. Above the message box he stands on top of it.
      const shows = side === 'settings' ? atWork : side === 'cosmetics' ? () => (isForAll ? standing(now.him) : who === 0 ? standing(look) : miniStanding(look, who, 19)) : undefined
      const isShown = hasKeys && placement === 'dock' && shows !== undefined
      // Where he is a picture he is one here as well, with all he has on.
      const Image = e.surface === 'terminal' && terminal.isPictured ? $.ui.resolve(e).Image : undefined
      const drawn = isShown && Image !== undefined ? pictureOf(shows(), { columns: columnsFor(0), rows: ROWS - 1 }) : undefined
      const rows = isShown && drawn === undefined ? inCharacters(shows, await styleHere($)) : []
      const hasPicture = drawn !== undefined || rows.length > 0
      const picture = Image !== undefined && drawn !== undefined ? <Image key="him" source={{ png: drawn.png }} columns={drawn.columns} rows={drawn.rows} alt=" " /> : rows.map(row => (
        <Box height={1}>
          {row.map(inked).map(({ text, ...colors }) => (
            <Text {...colors}>{text}</Text>
          ))}
        </Box>
      ))
      const top = (
        <Box flexDirection="column">
          {hasKeys && <Text dimColor>{isFocused ? 'Tab: next  Enter: pick  Esc: close' : 'Click, or press ctrl+x tab for the keys'}</Text>}
          <Box flexWrap="wrap" columnGap={2} marginBottom={side === 'animations' || (hasPicture && side === 'cosmetics') ? 0 : 1}>
            {SIDES.map(([id, title]) => (
              <Button key={`side-${id}`} plain label={marked(title, id === side)} onPress={goTo({ side: id })} />
            ))}
          </Box>
          {hasField(Input) && <Input key={`search-${round}`} placeholder="Search everything" onInput={lookFor} onSubmit={lookFor} />}
        </Box>
      )
      const people = (
        <Box flexDirection="column">
          <Box flexWrap="wrap" columnGap={2} marginTop={1}>
            {SEATS.map(one => (
              <Button key={`who-${one}`} plain label={marked(titleOf(one), isSelected(one))} onPress={select(one)} />
            ))}
          </Box>
          <Text>
            {title}: {names}
          </Text>
        </Box>
      )
      const listed = ({ key, name, isOn, wear, isThing }: Card) => <Button key={key} plain label={marked(name, isOn)} onPress={() => change($, isTerminal, scope, wear, isThing)} />
      const flow = isInline ? ({ flexWrap: 'wrap', columnGap: 2 } as const) : ({ flexDirection: 'column' } as const)
      if (found !== undefined) {
        const { tabs, costumes, folds, moreFolds, groups, isNothing } = found

        return (
          <Box flexDirection="column">
            {top}
            {isNothing && <Text dimColor>{nothing}</Text>}
            {tabs.length > 0 && (
              <Box flexWrap="wrap" columnGap={2} marginTop={1}>
                <Text dimColor>Go to</Text>
                {tabs.map(([id, title]) => (
                  <Button key={`tab-${id}`} plain label={title} onPress={goTo({ side: 'cosmetics', tab: id })} />
                ))}
              </Box>
            )}
            {costumes.length > 0 && people}
            {costumes.map(({ title, cards, more }) => (
              <Box flexDirection="column" marginTop={1}>
                <Text weight="bold">{title}</Text>
                <Box {...flow}>{cards.map(listed)}</Box>
                {more > 0 && <Text dimColor>{`and ${more} more`}</Text>}
              </Box>
            ))}
            {folds.length > 0 && listPlaybill({ Box, Button, Text }, folds, hasKeys)}
            {moreFolds > 0 && <Text dimColor>{`and ${moreFolds} more`}</Text>}
            {groups.length > 0 && <Box marginTop={1}>{listSettings({ Box, Button, Text }, { groups }, { columns, isTerminal: hasKeys, isShort: isInline, isOld: !canHold })}</Box>}
          </Box>
        )
      }
      if (folds !== undefined || settings !== undefined) {
        return (
          <Box flexDirection="column">
            {top}
            {picture}
            {listStall({ Box, Button, Text }, own)}
            {folds !== undefined && listPlaybill({ Box, Button, Text }, folds, hasKeys)}
            {settings !== undefined && (
              <Box marginTop={hasPicture ? 1 : 0}>{listSettings({ Box, Button, Text }, settings, { columns, isTerminal: hasKeys, isShort: isInline, isOld: !canHold })}</Box>
            )}
          </Box>
        )
      }

      return (
        <Box flexDirection="column">
          {top}
          {!isTerminal && listScopes({ Box, Button, Text }, scopes)}
          {picture}
          {people}
          {lines.length > 0 && listLines({ Box, Button, Text }, plans)}
          {!hasKeys && keepOrUndress}
          {tabs.length > 1 && (
            <Box flexWrap="wrap" columnGap={2} marginTop={1}>
              {tabs.map(([id, title]) => (
                <Button key={`tab-${id}`} plain label={marked(title, id === tab)} onPress={show({ tab: id })} />
              ))}
            </Box>
          )}
          {choice.length > 0 && (
            <Box flexWrap="wrap" columnGap={2}>
              {choice.map(({ key, name, isShowing, press }) => (
                <Button key={key} plain label={marked(name, isShowing)} onPress={press} />
              ))}
            </Box>
          )}
          {listStall({ Box, Button, Text }, own)}
          {isPlanning ? (
            listPlanner({ Box, Button, Text }, plans)
          ) : (
            <Box {...flow} marginTop={1}>
              {cards.length === 0 && <Text dimColor>{none}</Text>}
              {cards.map(listed)}
            </Box>
          )}
          {/* These come and go, and a terminal goes by how many buttons come before the one that has the keys. */}
          {hasKeys && keepOrUndress}
        </Box>
      )
    }

    const { Box, Button, Input, Link, Svg, Text } = $.ui.resolve(e)
    if (e.props.placement === 'widget') {
      return (
        <Box flexDirection="column" alignItems="center">
          <Svg {...photoOf(now, 2)} alt="Clawd and his minis" />
        </Box>
      )
    }

    const size = isNarrow ? 3 : 4
    const widthFor = (isOfTeams: boolean): number => cardWidth(columns, isOfTeams ? (isNarrow ? SIX_NARROW : SIX) : ONE)
    const person = (one: number) => {
      const wears = lookOf(now, one)

      return (
        <Button
          key={`who-${one}`}
          plain
          label={`${titleOf(one)}, ${namesOf(wears).join(', ') || 'nothing on'}${isSelected(one) ? ', being dressed' : ''}`}
          onPress={select(one)}
        >
          <Box flexDirection="column" alignItems="center">
            {framed({ Box, Svg }, one === 0 ? alone(0, wears, [-22, -31.5, 44, 31.5], size) : alone(one, wears, ALL, size / 2))}
            <Box width={one === 0 ? 8 : 4} height={0.1} marginTop={0.8} backgroundColor={isSelected(one) ? 'claude' : CLEAR} />
          </Box>
        </Button>
      )
    }

    const sides = (
      <Box marginBottom={0.75} justifyContent="center">
        <Box borderStyle="round" borderColor="subtle" padding={0} columnGap={0.25}>
          {SIDES.map(([id, title]) => (
            <Button key={`side-${id}`} plain label={id === side ? `${title}, showing` : title} onPress={goTo({ side: id })}>
              <Box borderStyle="round" borderColor={id === side ? 'claude' : CLEAR} paddingX={isNarrow ? 0.7 : 2} paddingY={0.15}>
                <Text weight="medium" dimColor={id !== side}>
                  {title}
                </Text>
              </Box>
            </Button>
          ))}
        </Box>
      </Box>
    )
    const field = hasField(Input) && (
      <Box marginBottom={1} justifyContent="center" alignItems="center" columnGap={1}>
        <Input key={`search-${round}`} placeholder="Search everything" onInput={lookFor} onSubmit={lookFor} />
        {typed !== '' && <Button key="search-clear" plain dimColor label="Clear" onPress={goTo({})} />}
      </Box>
    )
    const people = (
      <Box flexWrap="wrap" justifyContent="center" alignItems="flex-end">{SEATS.slice(1).reverse().map(person)}</Box>
    )
    // As they stand on the message box: he is at the right end, with the first of them next to him. Where they don't fit in one row he is on top.
    const everybody = isNarrow ? [person(0), people] : [people, person(0)]
    const named = (
      <Box marginTop={1} justifyContent="center">
        <Text>
          <Text weight="medium">{title}</Text>
          <Text dimColor>{`  ${names}`}</Text>
        </Text>
      </Box>
    )
    const gallery = (cards: readonly Card[], width: number) => (
      <Box flexWrap="wrap" gap={GAP}>
        {cards.map(({ key, name, isOn, picture, wear, isThing }) => (
          <Button key={key} plain label={isOn ? `${name}, on now` : name} onPress={() => change($, false, scope, wear, isThing)}>
            <Box width={width} flexDirection="column" alignItems="center" borderStyle="round" borderColor={isOn ? 'claude' : CLEAR} paddingX={0} paddingTop={0.8} paddingBottom={0.6}>
              {framed({ Box, Svg }, picture())}
              <Box flexDirection="column" alignItems="center" marginTop={0.6}>
                {linesOf(name, width).map(line => (
                  <Text size="caption" dimColor={!isOn} wrap="truncate-end">
                    {line}
                  </Text>
                ))}
              </Box>
            </Box>
          </Button>
        ))}
      </Box>
    )
    if (found !== undefined) {
      const { tabs, costumes, folds, moreFolds, groups, isNothing } = found

      return (
        <Box flexDirection="column">
          {sides}
          {field}
          {isNothing && (
            <Box justifyContent="center">
              <Text dimColor>{nothing}</Text>
            </Box>
          )}
          {tabs.length > 0 && (
            <Box marginBottom={1} flexWrap="wrap" justifyContent="center" columnGap={1}>
              {tabs.map(([id, title]) => (
                <Button key={`tab-${id}`} plain label={`Go to ${title}`} onPress={goTo({ side: 'cosmetics', tab: id })}>
                  <Text size="footnote" color="claude">{`Go to ${title}`}</Text>
                </Button>
              ))}
            </Box>
          )}
          {costumes.length > 0 && (
            <Box flexWrap="wrap" justifyContent="center" alignItems="flex-end" rowGap={0.5}>
              {everybody}
            </Box>
          )}
          {costumes.length > 0 && named}
          {scope !== 'all' && costumes.length > 0 && (
            <Box justifyContent="center">
              <Text size="caption" dimColor>{`For this ${scope}`}</Text>
            </Box>
          )}
          {costumes.map(({ tab, title, cards, more }) => (
            <Box flexDirection="column" marginTop={1.5} rowGap={0.6}>
              <Text weight="medium">{title}</Text>
              {gallery(cards, widthFor(tab === 'crews'))}
              {more > 0 && <Text size="footnote" dimColor>{`and ${more} more`}</Text>}
            </Box>
          ))}
          {folds.length > 0 && (
            <Box flexDirection="column" marginTop={1.5} rowGap={0.6}>
              <Text weight="medium">Animations</Text>
              {drawPlaybill({ Box, Button, Svg, Text }, { cardWidth, linesOf, columns, isNarrow }, folds)}
              {moreFolds > 0 && <Text size="footnote" dimColor>{`and ${moreFolds} more`}</Text>}
            </Box>
          )}
          {groups.length > 0 && <Box marginTop={1.5} flexDirection="column">{drawSettings({ Box, Button, Text }, { groups }, { columns, isNarrow })}</Box>}
        </Box>
      )
    }
    const isBeside = columns >= BESIDE
    const panel = drawScopes({ Box, Button, Svg, Text }, scopes, { isBeside, isNarrow })
    if (folds !== undefined || settings !== undefined) {
      return (
        <Box flexDirection="column">
          {sides}
          {field}
          {drawStall({ Box, Button, Text }, own)}
          {folds !== undefined && drawMarketplace({ Box, Link, Text })}
          {folds !== undefined && drawPlaybill({ Box, Button, Svg, Text }, { cardWidth, linesOf, columns, isNarrow }, folds)}
          {settings !== undefined && drawSettings({ Box, Button, Text }, settings, { columns, isNarrow })}
        </Box>
      )
    }

    return (
      <Box flexDirection="column">
        {sides}
        {field}
        {!isBeside && panel}
        <Box alignItems="center" justifyContent="center">
          {isBeside && (
            <Box width={PANEL} flexShrink={0}>
              {panel}
            </Box>
          )}
          <Box flexWrap="wrap" justifyContent="center" alignItems="flex-end" rowGap={0.5} {...(isBeside && { flexGrow: 1, flexShrink: 1, minWidth: 0 })}>
            {everybody}
          </Box>
        </Box>
        {named}
        {lines.length > 0 && drawLines({ Box, Button, Svg, Text }, plans)}
        <Box marginTop={0.5} minHeight={isNarrow ? 2.4 : 1.2} flexWrap="wrap" justifyContent="center" alignItems="flex-start" columnGap={1.5} rowGap={0.4}>
          {isAnyoneDressed && <Button key="star" plain dimColor label={star} onPress={keepOrDrop} />}
          {isAnyoneDressed && (
            <Box flexWrap="wrap" justifyContent="center" columnGap={1.5} rowGap={0.4}>
              {isUndressable && <Button key="undress" plain dimColor label={undress} onPress={() => change($, false, scope, before => withLook(before, who, {}))} />}
              <Button key="undress-all" plain dimColor label="Undress everyone" onPress={undressAll} />
            </Box>
          )}
        </Box>
        <Box marginTop={1.5} marginBottom={1.5} flexWrap="wrap" justifyContent="center" gap={0.25}>
          {TABS.map(([id, title]) => (
            <Button key={`tab-${id}`} plain label={id === tab ? `${title}, showing` : title} onPress={show({ tab: id })}>
              <Box flexDirection="column" paddingX={isNarrow ? 0.9 : 1.25} paddingTop={0.6}>
                <Text dimColor={id !== tab} weight="medium">
                  {isNarrow && id === 'favourites' ? '★' : title}
                </Text>
                <Box height={0.1} marginTop={0.6} backgroundColor={id === tab ? 'claude' : CLEAR} />
              </Box>
            </Button>
          ))}
        </Box>
        {choice.length > 0 && (
          <Box marginBottom={1} flexWrap="wrap" justifyContent="center" gap={0.5}>
            {choice.map(({ key, name, isShowing, press }) => (
              <Button key={key} plain label={isShowing ? `${name}, showing` : name} onPress={press}>
                <Text size="footnote" dimColor={!isShowing} weight={isShowing ? 'medium' : 'regular'}>
                  {name}
                </Text>
              </Button>
            ))}
          </Box>
        )}
        {drawStall({ Box, Button, Text }, own)}
        {!isPlanning && drawMarketplace({ Box, Link, Text })}
        {isPlanning && drawPlanner({ Box, Button, Svg, Text }, { photoOf, cardWidth, linesOf, columns, isNarrow }, plans)}
        {!isPlanning && cards.length === 0 && (
          <Box justifyContent="center">
            <Text dimColor>{none}</Text>
          </Box>
        )}
        {gallery(cards, widthFor(isForAll))}
      </Box>
    )
  })
}
