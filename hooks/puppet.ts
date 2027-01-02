import { inkOf, pictureIn } from './costumes'
import { HOME, isOwn, POSE } from './format'
import type { Act, Spot, Step, Thing } from './format'
import { him, IDLE } from './idles'
import type { Pastime } from './idles'
import { dressed, ease, HEIGHT, INK, paint, within } from './pixels'
import type { Look } from './pixels'
import { addOwn } from './repertoire'
import { CHEER } from './scenes'
import type { Cheer } from './scenes'
import { playsWith } from './words'

/**
 * Plays an animation that somebody wrote in a file. Each of its steps says how things are to be at its end, and all of it moves
 * there from how it was. He adds the last step himself, so that whatever they wrote he ends as he began, and if he is called
 * away in the middle, `paint.into` takes him back from wherever he is, and every thing the way it came.
 */

/** Where a thing is, and how much of it is there: 0 is out of sight, 1 all of it. */
type Placed = { x: number; y: number; here: number }
/** Everything there is to move: his pose, number by number, and the things. */
type State = { look: Look | undefined; pose: Readonly<Record<string, number>>; things: Readonly<Record<string, Placed>> }
/** From when to when a step goes, and from what to what. */
type Leg = { from: number; takes: number; pace: Step['pace']; jump: number; was: State; is: State; flies: Readonly<Record<string, number>> }

/** The numbers of his pose by their places: which way each of them is written in a step. */
const PARTS = { eyes: ['ex', 'ey'], arms: ['left', 'right'], feet: ['foot0', 'foot1', 'foot2', 'foot3'] } as const
const NAMES: readonly string[] = [...Object.values(PARTS).flat(), ...Object.keys(POSE)]
const AT_FIRST: State = { look: undefined, pose: Object.fromEntries(NAMES.map(name => [name, 0])), things: {} }

/** How things are once a step is over. Whatever it leaves out stays as it was. */
const after = (was: State, step: Omit<Partial<Step>, 'move'>, move: Step['move']): State => {
  const pose = { ...was.pose }
  for (const [part, names] of Object.entries(PARTS)) names.forEach((name, i) => (pose[name] = step[part as keyof typeof PARTS]?.[i] ?? pose[name] ?? 0))
  for (const name of Object.keys(POSE)) pose[name] = step[name as keyof typeof POSE] ?? pose[name] ?? 0
  const put = (name: string, spot: Spot): Placed => {
    const last = was.things[name]

    return spot === 'away' ? { x: last?.x ?? 0, y: last?.y ?? 0, here: 0 } : { x: spot[0], y: spot[1], here: 1 }
  }

  return { look: step.look ?? was.look, pose, things: { ...was.things, ...Object.fromEntries(Object.entries(move).map(([name, spot]) => [name, put(name, spot)])) } }
}
/** How he looks while no step says otherwise. */
const RESTS = { waiting: 'open', finished: 'happy' } as const
const legsOf = ({ steps, things, when }: Act): readonly Leg[] => {
  const legs: Leg[] = []
  let [from, was] = [0, AT_FIRST]
  const go = (is: State, takes: number, { pace, jump, move }: Pick<Step, 'pace' | 'jump' | 'move'>): void => {
    // What wasn't there comes in at the place it goes to.
    const before = Object.fromEntries(Object.entries(is.things).map(([name, to]) => [name, (was.things[name]?.here ?? 0) > 0 ? (was.things[name] as Placed) : { ...to, here: 0 }]))
    legs.push({ from, takes, pace, jump, was: { ...was, things: before }, is, flies: Object.fromEntries(Object.entries(move).map(([name, spot]) => [name, before[name]?.here === 0 || spot === 'away' ? 0 : spot[2]])) })
    from += takes
    was = is
  }
  steps.forEach(step => go(after(was, step, step.move), step.takes, step))
  const away = Object.fromEntries(Object.keys(things).map(name => [name, 'away'] as const))
  const isHome = (was.look ?? RESTS[when]) === RESTS[when] && Object.values(was.pose).every(one => one === 0) && Object.values(was.things).every(({ here }) => here === 0)
  if (!isHome) go(after({ ...was, look: undefined, pose: AT_FIRST.pose }, {}, away), HOME[when], { pace: 'smooth', jump: 0, move: away })

  return legs
}

const PACED: Readonly<Record<Step['pace'], (p: number) => number>> = { smooth: p => ease(p, 0, 1), even: p => p, faster: p => p * p, slower: p => 1 - (1 - p) ** 2 }
/** A hop with a small crouch before it and after it, as in his own: how high he is, and how much he gives. */
const hop = (p: number, high: number): { up: number; give: number } => {
  const air = Math.max(0, Math.min(1, (p - 0.14) / 0.72))
  const crouch = p < 0.14 ? p / 0.14 : p > 0.86 ? (p - 0.86) / 0.14 : 0

  return { up: high * 4 * air * (1 - air), give: Math.min(3, 0.3 * high) * Math.sin(crouch * Math.PI) }
}

/** Draws him in it, `t` tenths of a second in. */
export const player = (act: Act): { lasts: number; still: number; draw: (t: number) => void } => {
  const rests = RESTS[act.when]
  const legs = legsOf(act)
  const lasts = legs.reduce((sum, { takes }) => sum + takes, 0)
  const things = Object.entries(act.things).map(([name, thing]) => {
    const [wide, high] = [thing.picture[0]?.length ?? 0, thing.picture.length]

    return { ...thing, name, wide, high, draw: pictureIn(thing.picture, letter => inkOf(letter, act.colors) ?? INK) }
  })
  type Made = (typeof things)[number]

  const draw = (t: number): void => {
    const leg = legs.find(({ from, takes }) => t < from + takes) ?? legs.at(-1)
    if (leg === undefined) return him({ look: rests })
    const p = Math.max(0, Math.min(1, (t - leg.from) / leg.takes))
    const paced = PACED[leg.pace](p)
    const { into, around = into } = paint
    const to = (from: number, end: number, by = paced): number => from + (end - from) * by
    const its = (name: string): number => to(leg.was.pose[name] ?? 0, leg.is.pose[name] ?? 0)
    const { up, give } = hop(p, leg.jump)
    const [squash, high] = [its('dip') + give, up * into]
    const mouth = Math.round(its('mouth') * into)
    /** Where the top of his head is now, and how far he has gone to the side. */
    const [head, aside] = [28 + Math.round(squash * into) - high, (its('walk') + its('lean')) * into]
    const put = (one: Made): void => {
      const [was, is] = [leg.was.things[one.name], leg.is.things[one.name]]
      if (was === undefined || is === undefined) return
      const flies = leg.flies[one.name] ?? 0
      // Whoever throws something throws it at an even pace: only up and down it gets slower and faster.
      const [x, y] = [to(was.x, is.x, flies > 0 ? p : paced), to(was.y, is.y) + flies * 4 * p * (1 - p)]
      const here = to(was.here, is.here) * around
      if (here <= 0) return
      const tall = one.isOnHead ? (dressed.hat?.over(x, x + one.wide) ?? 0) : 0
      const bottom = one.isOnHead ? head - tall - y : HEIGHT - y
      const top = bottom - one.high
      const left = 12 + x + (one.isOnHead ? aside : 0)
      if (one.comes === 'grows') within(left - 1, -HEIGHT, left + one.wide + 1, Math.round(bottom), () => one.draw(left, top + one.high * (1 - here)))
      else one.draw(left, one.comes === 'above' ? top - Math.max(0, bottom) * (1 - here) : top + (HEIGHT - top) * (1 - here))
    }
    // What is to be on his head comes up behind him, and not through him.
    const isAfter = ({ name, isBehind, isOnHead, comes }: Made): boolean => isBehind || (isOnHead && comes === 'below' && to(leg.was.things[name]?.here ?? 0, leg.is.things[name]?.here ?? 0) * around < 1)
    things.filter(isAfter).forEach(put)
    paint.drop -= high
    him({
      // Each step begins with him as the one before left him, and so the first with him just standing there.
      look: (p > 0 ? leg.is.look : leg.was.look) ?? rests,
      ex: its('ex'),
      ey: its('ey'),
      left: its('left'),
      right: its('right'),
      feet: [its('foot0'), its('foot1'), its('foot2'), its('foot3')],
      lean: its('lean'),
      dx: its('walk'),
      squash,
      ...(mouth > 0 && { mouth: [mouth, 37] as const }),
    })
    paint.drop += high
    things.filter(one => !isAfter(one)).forEach(put)
  }

  return { lasts, still: clearest(act, legs), draw }
}
/** What the window shows of it: the end of the step with most of the things to be seen beside him, or else with him furthest from how he stands. */
const clearest = ({ things }: Act, legs: readonly Leg[]): number => {
  const [FROM, TO, TALL] = [-7, 37, 32] as const
  const seen = ({ x, y, here }: Placed, thing: Thing | undefined): number => {
    const [wide, high] = [thing?.picture[0]?.length ?? 0, thing?.picture.length ?? 0]
    const low = thing?.isOnHead === true ? y + 20 : y

    return here === 0 ? 0 : Math.max(0, Math.min(TO, x + wide) - Math.max(FROM, x)) * Math.max(0, Math.min(TALL, low + high) - low)
  }
  const worth = legs.map(({ is, from, takes }) => ({
    at: from + takes,
    is: Object.entries(is.things).reduce((sum, [name, one]) => sum + seen(one, things[name]), 0) + Object.values(is.pose).reduce((sum, one) => sum + Math.abs(one), 0),
  }))

  // A hair before that, as the next step may begin with him looking another way.
  return Math.max(0, worth.reduce((best, one) => (one.is > best.is ? one : best), { at: 1, is: -1 }).at - 0.1)
}

/** After a celebration he stands there and smiles, for as long as he does without one. */
const SMILES = 23
/** The kinds there may be animations for, and how one of each is made. Another kind is one more word in `WHENS` and one more line here. */
const KINDS = {
  waiting: {
    kind: IDLE,
    make: (id: string, act: Act): Pastime => {
      const { lasts, still, draw } = player(act)
      return { id, name: act.name, lasts, still, draw }
    },
  },
  finished: {
    kind: CHEER,
    make: (id: string, act: Act): Cheer => {
      const { lasts, still, draw } = player(act)
      return { id, name: act.name, lasts, still, draw: t => (t < lasts ? draw(t) : him({ look: t < SMILES ? 'happy' : 'open' })) }
    },
  },
} as const
// What he does for a working word is played the same way.
playsWith(player)
export const KIND_OF = { waiting: IDLE, finished: CHEER } as const

/** Has him do these besides what he always could, by their ids. With `isKept` he may be in the middle of one that he had before. */
export const teach = (acts: Readonly<Record<string, Act>>, isKept = false): void => {
  const all = Object.entries(acts)
  const { waiting, finished } = KINDS
  addOwn(waiting.kind, all.flatMap(([id, act]) => (act.when === 'waiting' ? [waiting.make(id, act)] : [])), isOwn, isKept)
  addOwn(finished.kind, all.flatMap(([id, act]) => (act.when === 'finished' ? [finished.make(id, act)] : [])), isOwn, isKept)
}
