import type { Elements, EngineInterface } from 'claude-code'

import type { Movement } from '../types'
import { choose, chosenNow } from './choices'
import { filmOf, stillOf } from './film'
import type { Film } from './film'
import { COLUMN, framed } from './framed'
import type { Picture } from './framed'
import { movementNow } from './movement'
import { CLAY } from './pixels'
import { SHELVES } from './reels'
import type { Shelf } from './reels'
import { asItCame, isTicked, tick, tickedOf, tickNone, tickOnly } from './repertoire'
import type { Chosen, Turn } from './repertoire'
import type { Finds } from './search'
import { asYours } from './stall'
import { isOfText } from './terminal'

/**
 * The Animations side of his wardrobe: everything he can do, by the kind of moment it is for, with a tick beside each. What there
 * is on it is worked out once, and drawn twice: with pictures that play, which are in `reels.ts`, and as a plain list.
 */

/** Only what there is something to choose of. */
const isChoice = ({ kind }: Shelf): boolean => kind.turns.length > 1 || kind.mayBeNone === true

// ---- What there is on it ----

type Act = { key: string; label: string; press: () => Promise<void> }
/** One of a kind. `isOnly` is one that he does every time. */
type Card = { name: string; isOn: boolean; isOnly: boolean; which: number; flip: Act; only?: Act }
/** `moves` is what he does if less motion was asked for, which his pictures do as well. */
type Fold = { shelf: Shelf; moves: Movement; title: string; when: string; count: string; isOpen: boolean; always?: string; note?: string; fold: Act; all?: Act; none?: Act; cards: Card[] }
export type Playbill = readonly Fold[]

/** Everything on it, and what each thing does. The kinds in `open` are unfolded, and `turnOver` folds one or unfolds it. */
export async function playbill($: EngineInterface, open: readonly string[], turnOver: (kind: string) => Promise<unknown>): Promise<Playbill> {
  const [chosen, moves] = await Promise.all([chosenNow($), movementNow($)])

  return SHELVES.filter(isChoice).map(shelf => ({ ...foldOf($, shelf, chosen, open.includes(shelf.kind.id), turnOver), moves }))
}
/** Only what was looked for: a kind that is called that with all it has, or else those of its cards that are. All of them are unfolded, and `goTo` goes to where that kind is.
 * There are `most` of them, and how many `more` there would be. */
export const amongFolds = (folds: Playbill, finds: Finds, goTo: (kind: string) => Promise<unknown>, most: number): { folds: Playbill; more: number } => {
  let room = most
  let more = 0
  const found = folds.flatMap(({ all: _, none: _none, note: _note, ...fold }) => {
    // Not by when he does it: that is a whole sentence, and most of them begin with “When”.
    const { title, cards } = fold
    const its = finds(title, 'animations') ? cards : cards.filter(({ name }) => finds(name, title, 'animations'))
    const shown = its.slice(0, room)
    room -= shown.length
    more += its.length - shown.length

    return shown.length === 0 ? [] : [{ ...fold, isOpen: true, cards: shown, fold: { ...fold.fold, press: async () => void (await goTo(fold.shelf.kind.id)) } }]
  })

  return { folds: found, more }
}
/** What it is called here. In a terminal it says so of one that he only does in the app. */
const nameHere = ({ id, name, isInApp }: Turn): string => (isInApp === true && isOfText() ? `${name} (in the app)` : asYours(id, name))
function foldOf($: EngineInterface, shelf: Shelf, chosen: Chosen, isOpen: boolean, turnOver: (kind: string) => Promise<unknown>): Omit<Fold, 'moves'> {
  const { kind } = shelf
  const { id, title, when, turns } = kind
  const ticked = tickedOf(kind, chosen)
  const [only, other] = ticked
  const does = (key: string, label: string, how: (now: Chosen) => Chosen): Act => ({ key: `${key}-${id}`, label, press: () => choose($, how) })
  const isSingle = kind.isEach !== true && only !== undefined && other === undefined && turns.length > 1

  return {
    shelf,
    title,
    when,
    count: `${ticked.length} of ${turns.length}`,
    isOpen,
    ...(isSingle && { always: nameHere(only) }),
    ...(only === undefined ? { note: kind.without ?? '' } : isSingle && kind.mayBeNone !== true && { note: 'One always stays ticked.' }),
    fold: { key: `kind-${id}`, label: title, press: async () => void (await turnOver(id)) },
    // Those that are each a thing of their own all come unticked, and nothing ticks them together.
    all: does('all', kind.isEach === true ? 'None' : turns.some(({ isExtra }) => isExtra === true) ? 'As it came' : 'All', now => asItCame(kind, now)),
    ...(kind.mayBeNone === true && kind.isEach !== true && { none: does('none', 'None', now => tickNone(kind, now)) }),
    cards: turns.map((turn, which) => {
      const isOn = ticked.includes(turn)

      return {
        name: nameHere(turn),
        isOn,
        isOnly: isSingle && isOn,
        which,
        // Another session may have ticked it by now.
        flip: does(`tick-${turn.id}`, turn.name, now => (isTicked(kind, turn, now) === isOn ? tick(kind, turn, now) : now)),
        ...(turns.length > 1 && kind.isEach !== true && { only: does(`only-${turn.id}`, 'Only this one', now => tickOnly(kind, turn, now)) }),
      }
    }),
  }
}

// ---- As a list ----

export type Plain = Pick<Elements['terminal'], 'Box' | 'Button' | 'Text'>
export const marked = (name: string, isOn: boolean): string => (isOn ? `${name} (on)` : name)
/** The whole of it. Whatever is pressed, there are as many buttons before it as there were, or a terminal's keys would end up on another one. */
export const listPlaybill = ({ Box, Button, Text }: Plain, folds: Playbill, isNarrow: boolean) => (
  <Box flexDirection="column">
    {folds.map(({ title, when, count, isOpen, always, note, fold, all, none, cards }) => (
      <Box flexDirection="column" marginTop={1}>
        <Button key={fold.key} plain label={`${isOpen ? '▾' : '▸'} ${title}: ${count}`} onPress={fold.press} />
        <Text dimColor>{always === undefined ? when : `Every time: ${always}`}</Text>
        {isOpen && (
          <Box flexWrap="wrap" columnGap={2}>
            {[all, none].map(one => one !== undefined && <Button key={one.key} plain label={one.label} onPress={one.press} />)}
          </Box>
        )}
        {isOpen && isNarrow && cards.length > 1 && <Text dimColor>“only” means that one every time.</Text>}
        {isOpen && note !== undefined && <Text dimColor>{note}</Text>}
        {isOpen &&
          cards.map(({ name, isOn, flip, only }) => (
            <Box flexWrap="wrap" columnGap={2}>
              <Button key={flip.key} plain label={`[${isOn ? 'x' : ' '}] ${name}`} onPress={flip.press} />
              {only !== undefined && <Button key={only.key} plain dimColor label={isNarrow ? 'only' : only.label} onPress={only.press} />}
            </Box>
          ))}
      </Box>
    ))}
  </Box>
)

// ---- With pictures ----

/** What the window lends: how wide its cards are, and a long name on two lines. */
export type Lent = {
  cardWidth: (columns: number, least: number) => number
  linesOf: (name: string, width: number) => string[]
  columns: number
  isNarrow: boolean
}
export type Drawn = Pick<Elements['desktop'], 'Box' | 'Button' | 'Svg' | 'Text'>
const CLEAR = '#00000000'
/** Neither light nor dark, so that it shows on both. */
const EDGE = '#8a8780'
const faded = ({ source, ...size }: Picture): Picture => ({ source: source.replace('<svg ', '<svg opacity="0.35" '), ...size })
const icon = (size: number, inside: string): Picture => ({ source: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">${inside}</svg>`, width: size, height: size })
export const boxAt = (isOn: boolean): Picture =>
  icon(14, isOn ? `<rect width="16" height="16" rx="4" fill="${CLAY}"/><path d="M4 8.4 7 11.3 12.2 5" fill="none" stroke="#ffffff" stroke-width="2.2"/>` : `<rect x="1" y="1" width="14" height="14" rx="3.5" fill="none" stroke="${EDGE}" stroke-width="1.6"/>`)
const arrowAt = (isOpen: boolean): Picture => icon(12, `<path d="${isOpen ? 'M3 5.5 8 10.5 13 5.5' : 'M5.5 3 10.5 8 5.5 13'}" fill="none" stroke="${EDGE}" stroke-width="2"/>`)
/** What a card has besides its picture, in columns. */
const AROUND = 0.4
/** What the tick takes of the room for a name, how many letters go in a column, and the most room that is made for a name. */
const [TICK, LETTERS, MOST_FOR_NAMES] = [2.4, 1.3, 14] as const
/** How wide a card has to be for the longest name of them to go on two lines. */
const roomFor = (cards: readonly Card[]): number => Math.min(MOST_FOR_NAMES, Math.max(...cards.map(({ name }) => name.length)) / 2 / LETTERS + TICK)

/**
 * What was made for each of them, which is only done once, when a kind is first unfolded. One of one's own is another as soon as its file
 * says something else, and gets another picture with that.
 */
const [films, stills] = [new WeakMap<Turn, Film>(), new WeakMap<Turn, string>()] as const
const once = <T,>(all: WeakMap<Turn, T>, turn: Turn, make: () => T): T => {
  const one = all.get(turn) ?? make()
  all.set(turn, one)

  return one
}
const NONE: Turn = { id: '', name: '' }
/** One of a kind, as it plays. */
const moving = ({ kind, draw, reel, view }: Shelf, which: number, size: number, moves: Movement): Picture => {
  const { plays, always } = once(films, kind.turns[which] ?? NONE, () => filmOf(t => draw(which, t), reel(which), view))

  return { source: moves === 'always' ? always : plays, width: Math.round(view[2] * size), height: Math.round(view[3] * size) }
}
/** What a folded row shows, which stands still, as a page of them would never come to rest: the one that says best what the kind is, or another if he doesn't do that. */
const standing = ({ kind, draw, reel, row: { id, at, view, size } }: Shelf, cards: readonly Card[]): Picture => {
  const best = cards.find(({ which }) => kind.turns[which]?.id === id)
  const { which = 0 } = (best?.isOn === false ? cards.find(({ isOn }) => isOn) : undefined) ?? best ?? {}
  const source = once(stills, kind.turns[which] ?? NONE, () => stillOf(draw(which, (which === best?.which ? at : undefined) ?? reel(which).still), view))

  return { source, width: Math.round(view[2] * size), height: Math.round(view[3] * size) }
}

export const drawPlaybill = ({ Box, Button, Svg, Text }: Drawn, { cardWidth, linesOf, columns, isNarrow }: Lent, folds: Playbill) => {
  const button = ({ key, label, press }: Act, title: string) => (
    <Button key={key} plain label={`${label}: ${title}`} onPress={press}>
      <Text size="footnote" dimColor>
        {label}
      </Text>
    </Button>
  )
  const inside = columns - 3.5

  return (
    <Box flexDirection="column" rowGap={0.5}>
      {folds.map(({ shelf, moves, title, when, count, isOpen, always, note, fold, all, none, cards }) => {
        const size = shelf.sizes[isNarrow ? 1 : 0]
        const width = cardWidth(inside, Math.max((shelf.view[2] * size) / COLUMN + AROUND, roomFor(cards)))
        const small = isNarrow ? undefined : standing(shelf, cards)

        return (
          <Box flexDirection="column" borderStyle="round" borderColor={isOpen ? 'inactive' : 'subtle'} paddingX={1} paddingY={0.4}>
            <Button key={fold.key} plain label={`${title}, ${count}, ${isOpen ? 'unfolded' : 'folded'}`} onPress={fold.press}>
              <Box width={inside} alignItems="center" columnGap={1.25}>
                {framed({ Box, Svg }, arrowAt(isOpen))}
                {small !== undefined && (
                  <Box width={12} justifyContent="center">
                    {framed({ Box, Svg }, cards.some(({ isOn }) => isOn) ? small : faded(small))}
                  </Box>
                )}
                <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0}>
                  <Text weight="medium">{title}</Text>
                  {always === undefined ? (
                    <Text size="footnote" dimColor>
                      {when}
                    </Text>
                  ) : (
                    <Text size="footnote" color="claude">{`Every time: ${always}`}</Text>
                  )}
                </Box>
                <Box flexShrink={0}>
                  <Text size="footnote" dimColor tabular>
                    {count}
                  </Text>
                </Box>
              </Box>
            </Button>
            {isOpen && (
              <Box marginTop={0.6} marginBottom={0.6} flexWrap="wrap" alignItems="center" columnGap={1.5}>
                {all !== undefined && button(all, title)}
                {none !== undefined && button(none, title)}
                {note !== undefined && (
                  <Text size="footnote" dimColor>
                    {note}
                  </Text>
                )}
              </Box>
            )}
            {isOpen && (
              <Box flexWrap="wrap" gap={0.75}>
                {cards.map(({ name, isOn, isOnly, which, flip, only }) => {
                  const film = moving(shelf, which, size, moves)

                  return (
                    <Box width={width} flexDirection="column" alignItems="center" borderStyle="round" borderColor={isOnly ? 'claude' : CLEAR} paddingX={0} paddingTop={0.5} paddingBottom={0.4}>
                      <Button key={flip.key} plain label={isOn ? `${name}, ticked` : name} onPress={flip.press}>
                        <Box width={width - 0.5} flexDirection="column" alignItems="center">
                          {framed({ Box, Svg }, isOn ? film : faded(film))}
                          <Box marginTop={0.5} alignItems="center" columnGap={0.7}>
                            {framed({ Box, Svg }, boxAt(isOn))}
                            <Box flexDirection="column">
                              {linesOf(name, width - TICK).map(line => (
                                <Text size="caption" dimColor={!isOn}>
                                  {line}
                                </Text>
                              ))}
                            </Box>
                          </Box>
                        </Box>
                      </Button>
                      {only !== undefined && (
                        <Button key={only.key} plain label={isOnly ? `${name}, every time` : `${only.label}: ${name}`} onPress={only.press}>
                          <Text size="caption" {...(isOnly ? { color: 'claude' } : { dimColor: true })}>
                            {isOnly ? 'Every time' : only.label}
                          </Text>
                        </Button>
                      )}
                    </Box>
                  )
                })}
              </Box>
            )}
          </Box>
        )
      })}
    </Box>
  )
}
