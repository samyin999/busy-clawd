import type { Act } from '../types'
import { actFrom } from './format'
import type { Act as Written } from './format'
import { IDLES } from './idles'
import { fits, isTicked } from './repertoire'
import type { Chosen } from './repertoire'
import { SILLIES, SILLY } from './thoughts'
import type { Silly } from './thoughts'
import { WORDBOOK } from './wordbook'

/**
 * What he does for the working words of Claude Code, such as “Baking”. Some go with a silly thing he could always do, and each of the
 * others has something of its own in `wordbook.ts`: one drawing for the app and for a terminal that shows pictures, and another for
 * one made of characters. Those only ever come with their word, so they are in no list where things are ticked.
 */

/** The same word, however it is written: without accents, capitals and apostrophes. */
const plainly = (word: string): string => word.normalize('NFD').replace(/[^\p{L}]/gu, '').toLowerCase()
/** From here on a number is not one of `SILLIES` but one of the words below, by its place. */
const FROM = 1000
const MOONWALKING = 'Moonwalking'
const PLACES: ReadonlyMap<string, number> = new Map([...WORDBOOK.map(({ word }) => word), MOONWALKING].map((word, i) => [plainly(word), FROM + i]))
/** The words that go with something he could always do, for where he picks the word himself. */
const ALSO = [
  'Befuddling', 'Billowing', 'Bloviating', 'Brewing', 'Choreographing', 'Churning', 'Crunching', 'Discombobulating', 'Drizzling', 'Fermenting', 'Fiddle-faddling', 'Finagling',
  'Flibbertigibbeting', 'Flummoxing', 'Hashing', 'Honking', 'Hullaballooing', 'Incubating', 'Infusing', 'Kneading', 'Leavening', 'Marinating', 'Misting', 'Nebulizing', 'Noodling', 'Orbiting',
  'Orchestrating', 'Percolating', 'Pontificating', 'Precipitating', 'Prestidigitating', 'Proofing', 'Puzzling', 'Razzle-dazzling', 'Razzmatazzing', 'Reticulating', 'Shenaniganing',
  'Simmering', 'Slithering', 'Smooshing', 'Spinning', 'Stewing', 'Swirling', 'Thundering', 'Tomfoolering', 'Topsy-turvying', 'Twisting', 'Unraveling', 'Whirlpooling', 'Whirring', 'Whisking',
  'Wrangling'
]

/** How an animation from a file is played. `puppet.ts` has that, and says so as it loads: it needs his scenes, and they need this. */
type Play = (act: Written) => { lasts: number; draw: (t: number) => void }
let play: Play | undefined
export const playsWith = (how: Play): void => void (play = how)
/** Each is only read once he does it: there are well over a hundred, and his drawing has a second to load in. */
const made = new Map<string, Silly>()
const onHisFeet = (id: string, name: string, lasts: number, plays: (t: number) => void): Silly => ({ id, name, lasts, pose: () => ({}), draw: () => undefined, plays })
const madeFrom = (which: number, isInTerminal: boolean): Silly | undefined => {
  const entry = WORDBOOK[which - FROM]
  if (entry === undefined) {
    const walk = which - FROM === WORDBOOK.length ? IDLES.find(({ id }) => id === 'moonwalk') : undefined
    return walk && onHisFeet(walk.id, walk.name, walk.lasts, t => walk.draw(t, 0))
  }
  const found = actFrom(isInTerminal ? entry.terminal : entry.app, isInTerminal ? 'cli' : 'desktop')
  if ('wrong' in found || play === undefined) return undefined
  const { lasts, draw } = play(found.is)

  return onHisFeet(plainly(entry.word), found.is.name, lasts, draw)
}
/** A silly thing by its number, as he does it here. */
export const sillyAt = (which: number | undefined, isInTerminal = false): Silly | undefined => {
  if (which === undefined || which < FROM) return SILLIES[which ?? -1]
  const key = `${which} ${isInTerminal}`
  const known = made.get(key)
  if (known !== undefined) return known
  const one = madeFrom(which, isInTerminal)
  if (one !== undefined) made.set(key, one)

  return one
}
export const isSillyTicked = (which: number, chosen: Chosen): boolean => {
  const one = SILLIES[which]

  return one === undefined ? which >= FROM : isTicked(SILLY, one, chosen)
}
/** The number of what goes with a working word, if he can do that here and it isn't unticked. */
export const goesWith = (word = '', act: Act = 'think', chosen: Chosen = {}, isInTerminal = false): number | undefined => {
  const which = SILLIES.findIndex(one => one.words?.test(word) === true && (act === 'think' || one.isAtDesk !== true) && fits(isInTerminal)(one) && isTicked(SILLY, one, chosen))

  return which >= 0 ? which : PLACES.get(plainly(word))
}
/** Every word that he has something to do for in the app, on his feet and at his desk alike. */
export const wordsFor = (chosen: Chosen = {}): readonly string[] => [...WORDBOOK.map(({ word }) => word), MOONWALKING, ...ALSO].filter(word => goesWith(word, 'ponder', chosen) !== undefined)
