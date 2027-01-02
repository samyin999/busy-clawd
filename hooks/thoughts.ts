import type { Act } from '../types'
import { during, isIn } from './idles'
import { BLUE, dressed, ease, GRAY, half, INK, LEFT, LINE, paint, PALE, pick, put, r, STEP, stub, times, within } from './pixels'
import type { Look } from './pixels'
import { fits, isTicked, pick as choose } from './repertoire'
import type { Chosen, Kind, Turn } from './repertoire'

/**
 * What hangs over his head while he thinks: a bubble with a few dots. And now and then, when he has been at it for a while,
 * something silly instead. All times are in tenths of a second.
 */

const mix = (from: number, to: number, p: number): number => from + (to - from) * p
const wave = (t: number, period: number): number => Math.sin((t / period) * Math.PI * 2)
/** Up and down again, once. */
const arc = (t: number, from: number, to: number): number => (t <= from || t >= to ? 0 : Math.sin(((t - from) / (to - from)) * Math.PI))

// ---- The plain one ----

/** Where his thought rises from: near the middle of his head, or beside a hat that is in the way there, and whatever he holds beside that. */
const risesFrom = (x: number): number => {
  const { hat, held } = dressed
  const [left] = paint.head
  const over = (from: number, to: number): number => Math.max(hat?.over(from - hat.x, to - hat.x) ?? 0, held?.(from - left, to - left) ?? 0)
  let at = x + 22
  while (over(at - 1, at + 3) > 2 || over(at + 1, at + 6) > 5) at -= 1

  return at
}
/** Its two small ones, on their way up from his head. `gone` is how far they have gone up into it, out of the way. */
const trail = (x: number, y: number, size: number, color: string, gone = 0): void => {
  const from = risesFrom(x)
  const at = (left: number, top: number, big: number): void => r(mix(left, x + 17, gone), mix(top, y - 16, gone), big, big, color)
  if (size > 0.3) at(from + 2, y - 8, 3)
  // The smallest one would touch his head, drawn coarsely.
  if (size > 0 && !paint.isCoarse) at(from, y - 4, 2)
}
const DOTS = [1, 2, 3, 2] as const
/** How many dots there are in it by now. */
const dotsAt = (t: number): number => pick(DOTS, Math.floor(t / 8))
const dot = (x: number, y: number, i: number): void => r(x + 11 + i * 5, y - 16, 3, 3, INK)
const loop = (x: number, y: number, t: number): void => times(dotsAt(t), i => dot(x, y, i))
/** How many there are `t` into something that takes all three: those there were when it began, and the others soon after, one by one. */
const gathered = (t: number, plain: number): number => Math.min(3, dotsAt(plain - Math.floor(t)) + Math.floor(t / 3))
/** How much lower it is once it is flat. */
const FLATTER = 2
/**
 * His thought, just above a head whose top is at `y`. `size` is how much of it is there, from 0 to 1, while it comes up from
 * his head or goes back. Its `dots` come and go one by one, unless there is something else in it. To make room for something
 * under it, its two small ones may have `gone` up into it, and it may be a little `flat`, both from 0 to 1.
 */
const bubble = (x: number, y: number, size: number, dots: () => void, color: string = PALE, gone = 0, flat = 0): void => {
  const top = y - 20
  if (size > 0.45) {
    const across = Math.round(12 * ease(size, 0, 1)) * 2
    const tall = Math.round(10 * ease(size, 0, 1))
    const less = Math.round(FLATTER * flat)
    const left = x + 6 + Math.round((24 - across) * 0.6)
    r(left, top + 11 - tall, across, tall - 2 - less, color)
    r(left + 2, top + 10 - tall, across - 4, tall - less, color)
  }
  trail(x, y, size, color, gone)
  if (size >= 1) dots()
}

// ---- The same in a terminal ----

/**
 * There it is spelled out in dots, two to a character each way: five characters wide and two high, with its tail. It is always just that, and only goes
 * from character to character, so it can't come apart. Its three dots are as large as what he juggles.
 */
const [WHOLE, SMALL, PUFF] = [['pppppppppp', 'pppppppppp', 'pppppppppp', '.....pp...'], ['', '..pppppp..', '..pppppp..', '.....pp...'], ['', '', '', '.....pp...']] as const
/** How wide a dot is, and what it is drawn in: a dot is a `STEP` high, as are characters wide. */
const DOT = 2
const [COLUMN, ROW] = [STEP, 2 * STEP]
const [WIDE, BODY, TALL] = [10 * DOT, 3 * STEP, 4 * STEP]
/** The one that is this far from the left in there, and all of them in the second row of it. */
const dotAt = (i: number): number => DOT + i * 3 * DOT
const toStep = (n: number): number => STEP * Math.round(n / STEP)
/** Anything on the screen itself, and not on him, who may be a little off his place just then. If he goes down for good, it goes along. */
const onScreen = (draw: () => void): void => {
  const { drop } = paint
  paint.drop = ROW * Math.round(drop / ROW)
  draw()
  paint.drop = drop
}
/** Draws it by its top left corner, with that many dots. It comes up from its tail in a few steps, and goes back the same way. */
const spelled = (left: number, top: number, size: number, many: number): void =>
  onScreen(() => {
    if (size <= 0) return
    ;(size > 0.6 ? WHOLE : size > 0.3 ? SMALL : PUFF).forEach((row, j) => {
      const from = row.indexOf('p')
      if (from >= 0) put(left + from * DOT, top + j * STEP, (row.lastIndexOf('p') + 1 - from) * DOT, STEP, PALE)
    })
    if (size >= 1) times(many, i => put(left + dotAt(i), top + STEP, 2 * DOT, STEP, INK))
  })
/** Whether what he has on leaves it free there, with a dot to spare. `head` is the top of that. */
const isFree = (left: number, top: number, head: number): boolean => {
  const { hat } = dressed

  return hat === undefined || hat.over(left - DOT - hat.x, left + WIDE + DOT - hat.x) < head - top - BODY
}
/** The lowest row it can be in with its tail clear of his head, and the one over that. */
const rowsFor = (head: number): readonly [number, number] => {
  const low = ROW * Math.max(0, Math.floor((head - TALL - STEP) / ROW))

  return [low, Math.max(0, low - ROW)]
}
/** How far it is from where the app has the left end of it. */
const FROM_APP = 8
/**
 * How far to the left of where the app has it his thought hangs in a terminal, where whatever he wears has the space over his head for itself. It ends
 * where his left `side` begins, or a character before that if his hat is in the way there. Further than the left end of the drawing it can't go.
 */
export const besideHat = (x: number, side: number, y: number): number => {
  if (!paint.isCoarse) return 0
  const [left, head] = [toStep(side) - WIDE, toStep(y)]
  const isBeside = rowsFor(head).some(top => isFree(left, top, head))

  return x + FROM_APP - Math.max(-LEFT, isBeside ? left : left - COLUMN)
}
/** The top left corner of it there. */
const hangsAt = (x: number, y: number): readonly [left: number, top: number] => {
  const [left, head] = [x + FROM_APP, toStep(y)]
  const [low, high] = rowsFor(head)

  return [left, isFree(left, low, head) ? low : high]
}
export const thought = (x: number, y: number, t: number, size: number): void => (paint.isCoarse ? spelled(...hangsAt(x, y), size, dotsAt(t)) : bubble(x, y, size, () => loop(x, y, t)))

/** How much there is of one of those as he is called away: whichever his plain thought doesn't have just then has gone by the end. */
const staysFor = (i: number, plain: number, into: number): number => (i < dotsAt(plain) ? 1 : Math.min(1, 2 * into))

// ---- The silly ones ----

/**
 * How he is at some moment: how far his head goes down, how far he leans and is turned round, how high his arms are, and his
 * feet, one after the other, how far his hands are off the keys, from 0 to 1, if he has any, and where he looks.
 */
export type Daft = { dip?: number; lean?: number; turned?: number; arms?: readonly [number, number]; feet?: readonly [number, number]; offKeys?: number; ex?: number; ey?: number; look?: Look }
/**
 * Where it all is: the left of his thought, the top of his head and how much of the thought there is, as above, and how far
 * down his front shows. `into` is how much he is still in the middle of it, which falls from 1 to 0 as he puts it away, and
 * with that it all turns back into his plain thought. `plain` is how far along that is, and `until` where his screen begins, if he has one.
 */
type Spot = { x: number; y: number; size: number; front: number; into: number; plain: number; until?: number }
export type Silly = Turn & {
  lasts: number
  /** It takes a desk. */
  isAtDesk?: true
  /** The working words of Claude Code that go with it, as the terminal shows them. The desktop app has none. */
  words?: RegExp
  /** One that is all of him, on his feet and with whatever he has there. From his desk he gets up for it. */
  plays?: (t: number) => void
  pose: (t: number) => Daft
  /** How far he has let go of whatever he holds, from 0 to 1, if he needs both his hands. */
  takesBoth?: (t: number) => number
  /** What is over his head meanwhile, and in front of him. */
  draw: (t: number, spot: Spot) => void
}

/** When his forehead touches down. */
const BONKS = [8, 21, 34] as const
const bonks: Silly = {
  id: 'bonk',
  name: 'Bonks his forehead on the desk',
  isInApp: true,
  lasts: 48,
  still: 35,
  isAtDesk: true,
  words: /^(Smooshing|Kneading|Crunching|Hashing|Befuddling|Puzzling|Flummoxing|Honking)$/i,
  pose: t => {
    const down = BONKS.reduce((sum, at) => sum + ease(t, at - 5, at) - ease(t, at + 3, at + 8) - 0.18 * arc(t, at, at + 2.5), 0)

    return { dip: 7 * down, ey: 1.5 * down, look: down > 0.5 ? 'shut' : 'open' }
  },
  // Every bonk knocks another dot into place.
  draw: (t, { x, y, size, into, plain }) => {
    if (into < 0.5) return thought(x, y, plain, size)
    const many = BONKS.filter(at => t >= at).length
    const hop = BONKS.reduce((sum, at) => sum + arc(t, at, at + 4), 0)
    bubble(x, y, size, () => times(Math.max(1, many), i => r(x + 11 + i * 5, y - 16 - (i === many - 1 ? hop * 2 : 0), 3, 3, INK)))
  },
}

/** When he turns round, from and to. */
const TURNS = [[4, 30], [34, 60]] as const
const turnedBy = (t: number): number => TURNS.reduce((sum, [from, to]) => sum + ease(t, from, to), 0)
const spins: Silly = {
  id: 'spin',
  name: 'Spins slowly round',
  isInApp: true,
  lasts: 64,
  still: 14,
  words: /^(Flibbertigibbeting|Spinning|Swirling|Whirring|Whirlpooling|Orbiting|Twisting|Whisking|Topsy-turvying|Churning)$/i,
  pose: t => {
    const p = turnedBy(t) % 1
    const step = p > 0.03 && p < 0.97 ? Math.floor(t / 3) % 2 : -1

    return { turned: p < 0.5 ? p * 48 : (p - 1) * 48, ex: 0, ey: 0, feet: [step === 0 ? 1 : 0, step === 1 ? 1 : 0], offKeys: during(t, 0, 64) }
  },
  // His dots go round with him.
  draw: (t, { x, y, size, into, plain }) => {
    if (into < 0.5) return thought(x, y, plain, size)
    const gone = turnedBy(t) * 18
    bubble(x, y, size, () => within(x + 8, y - 20, x + 28, y - 10, () => times(4, i => r(x + 5 + ((i * 6 + gone + 6) % 24), y - 16, 3, 3, INK))))
  },
}

/**
 * Tenths of a second from one throw to the next, by his left hand, his right, his left and so on. A dot is in the air for two
 * of those and in a hand for one, so that each of the three is thrown again by the other hand three throws later.
 */
const BEAT = 4
/** When he throws the first, how many go from hand to hand, and how long one takes to drop out of the bubble, or back up into it. */
const [FIRST, THROWS, SLIPS] = [16, 12, 6] as const
const throwAt = (nth: number): number => FIRST + nth * BEAT
/** When all of them are back. */
const ALL_BACK = throwAt(THROWS + 2) + SLIPS
/** His left hand, his right, or the bubble. */
type Place = 0 | 1 | 'bubble'
const handOf = (nth: number): Place => (nth % 2 === 0 ? 0 : 1)
/** Where one of his three dots is: how far from one place to another, or right there if those are the same. */
export const whereIs = (i: number, t: number): { from: Place; to: Place; p: number } => {
  // The one on the left goes first, then the one on the right, and the one in the middle last.
  const nth = pick([0, 2, 1], i)
  const [caught, last] = [throwAt(nth) - BEAT, throwAt(THROWS + nth)]
  if (t < caught - SLIPS || t >= last + SLIPS) return { from: 'bubble', to: 'bubble', p: 0 }
  if (t < caught) return { from: 'bubble', to: handOf(nth), p: 1 - (caught - t) / SLIPS }
  if (t >= last) return { from: handOf(THROWS + nth), to: 'bubble', p: (t - last) / SLIPS }
  const now = nth + 3 * Math.floor((t - caught) / (3 * BEAT))
  const [from, since] = [handOf(now), t - throwAt(now)]

  return since < 0 ? { from, to: from, p: 0 } : { from, to: from === 0 ? 1 : 0, p: since / (2 * BEAT) }
}
/** How high a hand is as it lets go of one, as it waits for the next, and as it gives under it. */
const [LETS_GO, WAITS, GIVES] = [4.8, 2.4, 0.4] as const
const swings = (hand: 0 | 1, t: number): number => {
  const [first, last] = [throwAt(hand), throwAt(THROWS + 2 - hand)]
  if (t < first - BEAT) return WAITS * ease(t, 2, 8)
  if (t >= last) return LETS_GO * (1 - ease(t, last + 1, last + 8))
  const p = (t - first + 2 * BEAT) % (2 * BEAT)
  if (p < BEAT) return mix(LETS_GO, WAITS, ease(p, 0, BEAT - 1))

  return p < BEAT + 1.5 ? mix(WAITS, GIVES, ease(p, BEAT, BEAT + 1.5)) : mix(GIVES, LETS_GO, ease(p, BEAT + 1.5, 2 * BEAT))
}

/**
 * In a terminal there is no telling a high arc from a low one, or a dot in his hand from one that is stuck to him. So there all three go round the same way,
 * one after the other: in one high arc over his head from his left hand to his right one, and in a moment behind him back to the left. This is when he throws
 * the first, how long until the next, how often each goes round, and how long it takes over his head, on his right hand, behind him, and out of the bubble or back into it.
 */
const ARCH = { first: 16, beat: 5, rounds: 3, flies: 12.5, lands: 0.6, passes: 0.6, slips: 3 } as const
const ROUND = 3 * ARCH.beat
const throwOf = (nth: number): number => ARCH.first + nth * ARCH.beat
/** When one leaves the bubble, to lie in his hand for a moment before he throws it, and when it is thrown back up there. */
const leavesAt = (nth: number): number => throwOf(nth) - ARCH.slips - 1
const backAt = (nth: number): number => throwOf(nth) + ARCH.rounds * ROUND
const ALL_THERE = backAt(2) + ARCH.slips
/** How far one is on its way from the bubble: 0 in there, 1 at his left hand, and from there on over his head, up to `FAR` at his right one. Behind him it is nowhere. */
const FAR = 4
const wayOf = (nth: number, t: number): number | undefined => {
  if (t < leavesAt(nth) || t >= backAt(nth) + ARCH.slips) return 0
  if (t < throwOf(nth)) return Math.min(1, (t - leavesAt(nth)) / ARCH.slips)
  if (t >= backAt(nth)) return 1 - (t - backAt(nth)) / ARCH.slips
  const u = (t - throwOf(nth)) % ROUND
  if (u < ARCH.flies + ARCH.lands) return 1 + (FAR - 1) * Math.min(1, u / ARCH.flies)

  return u < ARCH.flies + ARCH.lands + ARCH.passes ? undefined : 1
}
/** How high each hand is: up as it throws or catches one, first the one and then the other. */
const lifts = (hand: 0 | 1, t: number): number => {
  const [since, many, before, after] = hand === 0 ? [t - ARCH.first, 3 * ARCH.rounds + 2, 0.6, 1.2] : [t - ARCH.first - ARCH.flies, 3 * ARCH.rounds - 1, 1.2, 0.7]
  const u = since - ARCH.beat * Math.max(0, Math.min(many, Math.round(since / ARCH.beat)))

  return u > -before && u < after ? STEP : 0
}
/** His eyes go along with one of them. */
const looksAlong = (t: number): number => {
  const way = wayOf(0, t) ?? 1

  return way < 1 ? -2 * way : mix(-2, 2, (way - 1) / (FAR - 1))
}
const juggled = (t: number, { x, y, size, front, into, plain, until = Infinity }: Spot): void => {
  const [side] = paint.head
  const head = toStep(y)
  if (front < 16) {
    // Behind his laptop his arms are out of sight, and come up from there.
    const hang = head + 2 * STEP + toStep(2 * STEP * (1 - during(t, 0, ALL_THERE + 6, 5) * into))
    within(side - LEFT, 0, side, head + front, () => stub(side - 4, hang - lifts(0, t) * into))
    within(side + 24, 0, side + 24 + LEFT, head + front, () => stub(side + 23, hang - lifts(1, t) * into, true))
  }
  const { arms, drop } = paint
  // Called away, they come back the way they went, one after the other, and from over his head right into the side of the bubble.
  const stays = Math.min(into, size)
  // Meanwhile the bubble makes room for them: it goes up as far as it can, and a character to the left.
  const [near, low] = hangsAt(x, y)
  const aside = (ease(t, leavesAt(0) - 3, leavesAt(0) - 1) - ease(t, ALL_THERE + 1, ALL_THERE + 3)) * ease(stays, 0, 0.2)
  const [left, top] = [near + DOT * Math.round((aside * (Math.max(-LEFT, near - COLUMN) - near)) / DOT), low - STEP * Math.round((aside * low) / STEP)]
  // At the end of either arm, in a character that has nothing of him. With his screen in the way there it is on top of his hand instead.
  const from = COLUMN * Math.floor(arms[0][0] / COLUMN) - COLUMN
  const beyond = COLUMN * Math.ceil((arms[1][0] + 5) / COLUMN)
  const isNarrow = beyond + COLUMN > until
  const [to, starts, ends] = [isNarrow ? beyond - COLUMN : beyond, head + STEP, isNarrow ? head : head + STEP]
  const peak = Math.max(0, Math.min(head - 20, head - (dressed.hat?.tall ?? 0) - 2 * STEP))
  /** The top of what he wears there, or else of his head. */
  const topOver = (one: number, other: number): number => head - (dressed.hat?.over(one - dressed.hat.x, other - dressed.hat.x) ?? 0)
  /** Whether one there is right beside what he wears, or behind it. */
  const isBehind = (column: number, row: number): boolean => row < head && row + STEP > topOver(column - DOT, column + 3 * DOT)
  const ball = (atX: number, atY: number): void => {
    const [column, row] = [DOT * Math.round(atX / DOT), STEP * Math.round(atY / STEP)]
    // It is out of sight for a moment there, or only half of it would be left. So it is right under the end of a brim that stops halfway through a character.
    const isUnder = row === head && head % ROW > 0 && topOver(column, column + DOT) < head !== topOver(column + DOT, column + 2 * DOT) < head
    if (isBehind(column, row) || isUnder) return
    // What he wears has the characters it begins in for itself, so over those it is higher up. Where that is off the top it goes by whole ones.
    const hat = topOver(COLUMN * Math.floor(column / COLUMN), COLUMN * Math.ceil((column + 2 * DOT) / COLUMN))
    const above = ROW * Math.floor(hat / ROW)
    const isIn = hat < head && row < head && row + STEP > above
    if (isIn && above === 0) put(COLUMN * Math.round(column / COLUMN), -half(drop), 2 * DOT, STEP, BLUE)
    else put(column, (isIn ? above - STEP : row) - half(drop), 2 * DOT, STEP, BLUE)
  }
  /** One on its way over his head: steep at first, slower the higher it is, past the bubble and past what he wears where there is room to. */
  const over = (p: number): void => {
    // On top of his hand it is right beside him, so there it doesn't stay.
    if (isNarrow && p >= 1) return
    const isUp = p < 0.5
    const base = isUp ? starts : ends
    let row = STEP * Math.round((base - (1 - Math.abs(2 * p - 1) ** 3) * (base - peak)) / STEP)
    let column = DOT * Math.round(((from + to) / 2 - ((to - from) / 2) * Math.cos(p * Math.PI)) / DOT)
    const first = row < TALL ? left + WIDE + DOT : from - DOT
    const last = Math.min(to + DOT, COLUMN * Math.floor(until / COLUMN) - COLUMN)
    column = Math.max(first, column)
    while (isBehind(column, row) && (isUp ? column > first : column < last)) column += isUp ? -DOT : DOT
    // Not right under its tail.
    if (row >= TALL && row < TALL + STEP && column < left + 8 * DOT) row = TALL + STEP
    ball(column, row)
  }
  let home = 0
  times(3, nth => {
    const now = wayOf(nth, t)
    if (now === undefined) return
    const way = now - (1 - stays) * (FAR + 1)
    if (way <= (now > 1 && stays < 1 ? 1.6 : 0)) return void (home += 1)
    if (way > 1) return over((way - 1) / (FAR - 1))
    // The one on the right in there goes first, and the first to be back is the one on the left. Outside they are clear of its tail and of him.
    ball(mix(Math.min(from, left + dotAt(t < backAt(nth) ? 2 - nth : nth)), from, way), mix(top + TALL + STEP, arms[0][1], way ** 1.6))
  })
  // There are three of them before he begins, one after the other, and as many as he thinks on with once he is done.
  const many = t < leavesAt(0) ? gathered(t, plain) : t >= ALL_THERE ? Math.max(dotsAt(plain), 3 - Math.floor((t - ALL_THERE) / 3)) : home
  spelled(left, top, size, stays < 0.1 ? dotsAt(plain) : many)
}
const juggles: Silly = {
  id: 'juggle',
  name: 'Juggles his three dots',
  lasts: ALL_BACK + 8,
  still: 36,
  takesBoth: t => during(t, 0, ALL_BACK + 6, 5),
  words: /^(Juggling|Prestidigitating|Razzle-dazzling|Razzmatazzing|Orchestrating|Choreographing|Tomfoolering|Shenaniganing)$/i,
  pose: t => {
    if (paint.isCoarse) return { arms: [lifts(0, t), lifts(1, t)], ex: looksAlong(t), ey: 0, offKeys: during(t, 0, ALL_BACK + 8, 5) }
    // His eyes stay with one of them, or they would never come to rest.
    const { from, to, p } = whereIs(0, t)
    const at = (place: Place): number => (place === 'bubble' ? 0 : place === 0 ? -2.4 : 2.4)

    return { arms: [swings(0, t), swings(1, t)], ex: mix(at(from), at(to), ease(p, 0, 1)), ey: from === to && from !== 'bubble' ? 0 : -1, offKeys: during(t, 0, ALL_BACK + 8, 5) }
  },
  draw: (t, spot) => {
    if (paint.isCoarse) return juggled(t, spot)
    const { x, y, size, front, into, plain } = spot
    const [side, top] = paint.head
    const busy = during(t, 0, ALL_BACK + 6, 5) * into
    // Behind his laptop they are out of sight, and come up from there.
    if (front < 16) {
      const hang = top + 8 + 5 * (1 - busy)
      within(side - LEFT, 0, side, top + front, () => stub(side - 4, hang - swings(0, t) * into))
      within(side + 24, 0, side + 24 + LEFT, top + front, () => stub(side + 23, hang - swings(1, t) * into, true))
    }
    const { arms } = paint
    // It only gets flat once the last one is out, and is itself again before the first is back.
    const flat = (ease(t, FIRST - 1, FIRST + 3) - ease(t, throwAt(THROWS) - 3, throwAt(THROWS) + 1)) * into
    bubble(x, y, size, () => undefined, PALE, busy, flat)
    const there = ease(size, 0, 1)
    // Its place in the bubble, also while that goes back into his head.
    const home = (i: number): readonly [number, number] => [x + 18 + 2.4 * (1 - there) + (i - 1) * 5 * there - 2, y - 11 - 5 * there]
    const tall = 3
    /** Where one is in a hand: right on top of it if that is raised so far, and clear of his side. */
    const over = (hand: 0 | 1, up: number): number => Math.round(arms[hand][1] + swings(hand, t) * into) - up - tall
    const beside = (hand: 0 | 1): number => arms[hand][0] + 2 * hand
    const place = (i: number): readonly [number, number] => {
      const { from, to, p } = whereIs(i, t)
      const [homeX, homeY] = home(i)
      if (from === 'bubble') {
        if (to === 'bubble') return [homeX, homeY]
        // To his right hand it goes over his head first, and to the left one down first, under the one that goes up from there.
        const [begins, ends, falls] = to === 1 ? [0.1, 0.85, 1.6] : [0.5, 0.95, 1.2]
        return [mix(homeX, beside(to), ease(p, begins, ends)), mix(homeY, over(to, WAITS), p ** falls)]
      }
      // Back in there it is over its own place before it is up, or it would push the first one aside.
      if (to === 'bubble') return [mix(beside(from), homeX, ease(p, 0.1, 0.7)), mix(over(from, LETS_GO), homeY, 1 - (1 - p) ** 2)]
      if (from === to) return [beside(from), arms[from][1] - tall]
      // From his left hand they go high over his head, and from the right one low, so that they never meet.
      const [highest, steep] = from === 0 ? [top - 10, 4] : [top - 4.5, 2]
      const [starts, ends] = [over(from, LETS_GO), over(to, WAITS)]

      return [mix(beside(from), beside(to), ease(p, 0, 1)), mix(starts, ends, p) - (mix(starts, ends, 0.5) - highest) * (1 - Math.abs(2 * p - 1) ** steep)]
    }
    // There are three of them before he begins, one after the other, and as many as he thinks on with once he is done.
    const many = t < ALL_BACK ? gathered(t, plain) : Math.max(dotsAt(plain), 3 - Math.floor((t - ALL_BACK) / 3))
    times(many, i => {
      const [a, b] = place(i)
      const [homeX, homeY] = home(i)
      const big = half(3 * there * staysFor(i, plain, into))
      const [left, high] = [mix(homeX, a, into * there), mix(homeY, b, into * there)]
      const low = y - 10 - Math.round(FLATTER * flat)
      // Dark in there, and outside a color that can be made out on a dark background, on a light one and beside his arms.
      put(half(left), half(high), big, big, LINE)
      within(x + 6, 0, x + 30, low, () => put(half(left), half(high), big, big, INK))
    })
  },
}

/** The way his thread goes, by the top left of his head: down out of the bubble, over his forehead, and round and round him. */
const THREAD: readonly (readonly [x: number, y: number, long: number, isDown?: true])[] = [
  [16, -11, 5, true], [16, -6, 8], [24, -6, 5, true], [18, -1, 7], [11, 0, 7], [4, 1, 7], [-2, 2, 6], [-3, 2, 6, true],
  [-3, 8, 8], [5, 9, 7], [12, 10, 7], [19, 11, 8], [26, 9, 2, true], [19, 9, 7], [12, 10, 7], [5, 11, 7], [-3, 12, 8],
  [-3, 13, 2, true], [-2, 14, 8], [6, 13, 7],
]
/** Which of those go from right to left. */
const isLeftward = (i: number): boolean => (i >= 3 && i <= 6) || (i >= 13 && i <= 16)
/** Drawn coarsely it is twice as thick, so it only goes round him twice, over and under his eyes. The fourth goes to the left. */
const THICK_THREAD: typeof THREAD = [[16, -12, 6, true], [16, -6, 8], [24, -6, 8, true], [0, 0, 26], [-2, 0, 12, true], [-2, 10, 28]]
/** With a hat on in a terminal it comes down beside that, and only then goes round him. */
const THREAD_BESIDE: typeof THREAD = [[-8, -12, 12, true], [-8, 0, 34], [24, 0, 12, true], [-2, 10, 28]]
const longOf = (thread: typeof THREAD): number => thread.reduce((sum, [, , long]) => sum + long, 0)
const tangles: Silly = {
  id: 'tangle',
  name: 'Gets tangled in his thought',
  isInApp: true,
  lasts: 74,
  words: /^(Noodling|Bamboozling|Canoodling|Discombobulating|Unravell?ing|Reticulating|Wrangling|Finagling|Fiddle-faddling|Slithering)$/i,
  pose: t => ({ lean: 1.4 * during(t, 26, 50, 3) * wave(t - 26, 8), ex: isIn(t, 4, 12) ? 3 : isIn(t, 12, 20) ? -3 : 2 * during(t, 24, 52, 3) * wave(t - 26, 8), ey: isIn(t, 4, 24) ? 1 : 0, look: isIn(t, 30, 33) || isIn(t, 46, 50) ? 'shut' : 'open' }),
  draw: (t, { x, y, size, front, into, plain }) => {
    const out = (ease(t, 3, 26) - ease(t, 52, 70)) * into
    // He thinks on as it pulls out of there, so the dots come and go as ever.
    thought(x, y, plain, size)
    if (out === 0) return
    const [side, top] = paint.head
    const [thread, thick] = !paint.isCoarse ? [THREAD, 1] : [dressed.cap === undefined ? THICK_THREAD : THREAD_BESIDE, 2]
    let left = longOf(thread) * out * size
    within(-20, 0, 100, top + front, () =>
      thread.forEach(([a, b, long, isDown], i) => {
        const some = Math.min(long, left)
        left -= long
        if (some <= 0) return
        if (isDown === true) r(side + a, top + b, thick, some, PALE)
        else r(side + a + ((paint.isCoarse ? i === 3 : isLeftward(i)) ? long - some : 0), top + b, some, thick, PALE)
      }))
  },
}

/** When he blows, and when it pops. */
const PUFFS = [[8, 16], [19, 27], [30, 38]] as const
const POPS = 46
/** How full of dots it is, from 0 to 1: a third more with every puff. */
const fullAt = (t: number): number => PUFFS.reduce((sum, [from, to]) => sum + ease(t, from, to), 0) / 3
type Crammed = readonly [column: number, row: number, from: number]
/** Where they go, by columns and rows from the middle, and how full it is as each of them comes: always where there is room by then. */
const CRAM: readonly [Crammed, Crammed, Crammed, Crammed, ...Crammed[]] = [
  [-1, 0, 0], [0, 0, 0], [1, 0, 0],
  [-2, 0, 0.05], [2, 0, 0.09], [0, -1, 0.19], [0, 1, 0.205], [-1, -1, 0.22], [1, 1, 0.235], [1, -1, 0.25], [-1, 1, 0.265],
  [-2, 1, 0.38], [2, -1, 0.41], [-2, -1, 0.45], [2, 1, 0.49], [3, 0, 0.54], [-3, 0, 0.58],
  [3, 1, 0.69], [-3, -1, 0.71], [3, -1, 0.73], [-3, 1, 0.75], [-4, 0, 0.83], [4, 0, 0.85], [4, -1, 0.87], [-4, 1, 0.89], [4, 1, 0.91], [-4, -1, 0.93],
]
/** Beside a hat in a terminal there is less room, and it only gets taller. So there are fewer, until just before it pops as well. */
const CRAM_BESIDE: readonly Crammed[] = CRAM.filter(([column]) => Math.abs(column) < 3).map(([column, row], i, { length }) => [column, row, i < 3 ? 0 : 0.05 + (0.88 * (i - 3)) / (length - 4)])
const crams = (): readonly Crammed[] => (dressed.cap === undefined ? CRAM : CRAM_BESIDE)
/** Drawn coarsely they are smaller, or they would run into each other: each has the first dot of half a character, which begins here. */
const inCharacter = (x: number, y: number): readonly [number, number] => [4 * Math.round(x / 4), 4 * Math.round(y / 4)]
/** How much of one there is, from 0 to 1. The first three were there before. */
const grownAt = (i: number, full: number): number => (i < 3 ? 1 : Math.max(0, Math.min(1, (full - (crams()[i]?.[2] ?? 1)) / 0.06)))
/** How many he has blown into it by then. */
export const crammed = (t: number): number => CRAM.filter((_, i) => grownAt(i, fullAt(t)) > 0).length
/** From where to where it reaches, up and down, when it is that full. It gets taller first and then wider, as three rows go in there soon. */
const reaches = (y: number, full: number, there: number, quivers = 0): readonly [top: number, low: number] => {
  const more = Math.min(1, 1.8 * full)
  const top = Math.max(0, y - 10 - Math.round(10 * there + 4 * more))

  return [top, Math.min(y - (dressed.cap === undefined ? 3 : 2 * STEP), Math.max(y - 10, top + Math.round(10 * there + 8 * more))) - quivers]
}
const blows: Silly = {
  id: 'blow',
  name: 'Blows it up until it pops',
  isInApp: true,
  lasts: POPS + 24,
  still: 28,
  words: /^(Percolating|Fermenting|Leavening|Proofing|Billowing|Bloviating|Pontificating|Incubating|Hullaballooing)$/i,
  pose: t => ({ dip: PUFFS.reduce((sum, [from, to]) => sum - 1.4 * arc(t, from - 3, from + 1) + 1.6 * arc(t, from, to), 0) + 2 * arc(t, POPS, POPS + 6), ex: 1, ey: isIn(t, 2, POPS) ? -1 : 0, look: isIn(t, POPS, POPS + 4) ? 'shut' : 'open' }),
  draw: (t, { x, y, size, into, plain }) => {
    const late = t - POPS
    // Called away, he lets the air out as it goes back into his head.
    const full = fullAt(t) * (late < 0 ? into * size : 1)
    const there = ease(size, 0, 1)
    // It quivers, never smaller than what is in it.
    const quivers = late < 0 && t > PUFFS[2][1] ? 0.6 * Math.max(0, wave(t, 3)) * into : 0
    // As big as there is room for: up to the top, and down to his head.
    const wider = dressed.cap === undefined ? 9 * full + quivers : 0
    const across = 2 * Math.round(12 * there + wider)
    const [top, low] = reaches(y, full, there, Math.round(quivers))
    const left = x + 6 + Math.round(14.4 * (1 - there) - wider)
    // Where its dots are: as in his plain thought at first, and then in rows that just fit in there. They stay where they are as
    // it gets smaller again around them.
    const blown = fullAt(t)
    const some = Math.min(1, blown * 6) * into
    const [highest, lowest] = reaches(y, blown, 1)
    const [middle, center] = [x + 16 + some / 2, mix(y - 16, (highest + lowest - 3) / 2, some)]
    const at = (column: number, row: number): readonly [number, number] => [middle + column * mix(5, 4.5, Math.min(1, blown * 1.5) * into), center + row * 4.5]
    if (late >= 0) {
      // They fly up a little and drop, those over him no further than onto his head, and are gone before the next one comes.
      const [side, head] = paint.head
      const big = half(3 * (1 - ease(late, 5, 12)) * into * size)
      crams().forEach(([column, row], i) => {
        const [a, b] = at(column, row)
        const [over, down] = [half(a + column * 1.1 * ease(late, -2, 8)), half(Math.max(0, b + row * 0.6 * late - (0.9 + ((i * 5) % 7) * 0.12) * late + 0.3 * late ** 2))]
        const isOnHim = over > side - 3 && over < side + 24
        const ground = isOnHim ? head - (dressed.hat?.over(over - side, over - side + 3) ?? 0) : y + 28
        if (!paint.isCoarse) return within(-LEFT, 0, x + 42, ground, () => put(over, down, big, big, LINE))
        const [left, line] = inCharacter(over, down)
        if (big > 1 && left < x + 36 && line + 8 <= ground) put(left, line, 2, paint.isCoarsest ? 4 : 2, LINE)
      })
      return thought(x, y, plain, size * mix(1, ease(late, 10, 20), into))
    }
    trail(x, y, size, PALE, ease(full, 0.4, 0.7))
    if (across < 7) return
    // The bigger it is, the rounder.
    r(left, top + 1 + Math.round(2 * some), across, low - top - 2 - 2 * Math.round(2 * some), PALE)
    r(left + 1, top + 1, across - 2, low - top - 2, PALE)
    r(left + 2 + Math.round(some), top, across - 4 - 2 * Math.round(some), low - top, PALE)
    within(left, top, left + across, low, () => crams().forEach(([column, row], i) => {
      const [a, b] = at(column, row)
      if (paint.isCoarse && full >= CRAM[3][2]) {
        const [first, line] = inCharacter(x + 16, center)
        // Where a character is only two dots high, there is room between them if every other line of them is a little further on.
        if (i < 3 || grownAt(i, full) > 0.5) put(first + column * 4 + (paint.isCoarsest && row !== 0 ? 2 : 0), line + row * 4, 2, paint.isCoarsest ? 4 : 2, INK)
        return
      }
      const grown = i < 3 ? (i < gathered(t, plain) ? staysFor(i, plain, into) : 0) : grownAt(i, full)
      const big = half(3 * grown)
      put(half(a + (3 - big) / 2), half(b + (3 - big) / 2), big, big, INK)
    }))
  },
}

/** Where drops fall, from the left of his thought, and when each begins. */
const DROPS = [[9, 0], [25, 3], [15, 5], [5, 7], [21, 9], [29, 2], [11, 6]] as const
const FALLS = 11
const SOAKS = [14, 58] as const
const rains: Silly = {
  id: 'rain',
  name: 'Gets rained on',
  isInApp: true,
  lasts: 80,
  still: 45,
  words: /^(Marinating|Drizzling|Precipitating|Misting|Infusing|Stewing|Simmering|Brewing|Thundering|Nebulizing)$/i,
  pose: t => ({ ex: isIn(t, 8, 20) ? 1 : 0, ey: isIn(t, 8, 20) ? -2 : isIn(t, 20, 60) ? 1 : 0, look: isIn(t, 22, 60) ? 'shut' : 'open', dip: 1.5 * during(t, 20, 62, 4), lean: 1.6 * during(t, 63, 74, 3) * wave(t - 63, 4) }),
  draw: (t, { x, y, size, into, plain }) => {
    const dark = during(t, 2, 76, 12) * into
    if (dark === 0) return thought(x, y, plain, size)
    // It goes gray from below, and gets a hump, as clouds have.
    const cloud = (color: string): void => {
      const hump = Math.min(y - 20, Math.round(3 * dark))
      if (size >= 1 && hump > 0) r(x + 12, y - 20 - hump, 9, hump, color)
      // He thinks on in there, so its dots come and go as ever.
      bubble(x, y, size, () => loop(x, y, plain), color)
    }
    cloud(PALE)
    // Beside a wide hat the two small ones rise further to the left.
    within(x - LEFT, y - Math.round(24 * dark), x + 36, y, () => cloud(GRAY))
    // Called away, it lets the last of them fall.
    const now = t + FALLS * (1 - into)
    const [side, top] = paint.head
    DROPS.forEach(([dx, after]) => {
      const u = (now - SOAKS[0] - after) % FALLS
      const began = now - u
      if (now < SOAKS[0] + after || began > Math.min(t, SOAKS[1])) return
      // From beside a hat it is blown in under that, right in his face.
      const isBlown = dressed.cap !== undefined
      const at = x + dx + (isBlown ? 18 * (u / FALLS) : 0)
      const isOnHim = !isBlown && at > side - 2 && at < side + 25
      const ground = isOnHim ? top - (dressed.hat?.over(at - side, at - side + 1) ?? 0) : top + 16
      const fallen = y - 10 + 34 * (u / FALLS) ** 1.6
      // Drawn coarsely, one right under the cloud would only make that longer.
      if (paint.isCoarse && fallen < y - 4) return
      if (fallen + 3 <= ground) r(at, fallen, 1, 3, BLUE)
      // It breaks up on his head.
      else if (isOnHim && fallen < ground + 3) [-1, 1].forEach(way => r(at + way, ground - 1, 1, 1, BLUE))
    })
  },
}

export const SILLIES: readonly Silly[] = [bonks, spins, juggles, tangles, blows, rains]
export const SILLY: Kind<Silly> = { id: 'silly', title: 'Lost in thought', when: 'Now and then, in a long think', mayBeNone: true, without: 'He only thinks.', turns: SILLIES }

/**
 * Which of those that are ticked to do in thought, by its place in the list: the one that goes with a working word, if he can do that
 * where he is, or else any that he can. Without a word it is any as well.
 */
export const sillyFor = (act: Act, word = '', chosen: Chosen = {}, random = Math.random, isInTerminal = false): number | undefined => {
  const can = (one: Silly): boolean => (act === 'think' || one.isAtDesk !== true) && fits(isInTerminal)(one)
  const named = SILLIES.find(one => one.words?.test(word) === true && can(one) && isTicked(SILLY, one, chosen))
  const one = named ?? choose(SILLY, chosen, undefined, can, random)

  return one && SILLIES.indexOf(one)
}
/** Which one it is to be for the think he has just begun, if any. How `likely` that is, from 0 to 1, is said in `dials.ts`. */
export const maybeSilly = (likely: number, act: Act, word?: string, chosen?: Chosen, random = Math.random, isInTerminal = false): number | undefined => (random() < likely ? sillyFor(act, word, chosen, random, isInTerminal) : undefined)
