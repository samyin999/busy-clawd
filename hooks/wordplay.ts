import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Wordplay } from '../types'
import { holds, keeper, oneOf } from './keeper'
import type { Access } from './keeper'

/**
 * Whether he acts out Claude Code's working words, such as “Baking”. A terminal shows them by itself. The app has none, so there he
 * has one put on its line where that would only say “Working”. Turned off, he takes no notice of them, and the line stays as it is.
 */
export const WORDPLAY = [
  ['on', 'On'],
  ['off', 'Off'],
] as const
const wordplay = atom({ plugin: 'busy-clawd', key: 'wordplay' } as const, null as Wordplay | null)

/** Which it is, whatever was kept or sent. */
export const wordplayFrom: (kept: unknown) => Wordplay = oneOf<Wordplay>(WORDPLAY)
const kept = keeper({ from: wordplayFrom })
function held($: EngineInterface): Access<Wordplay> {
  return holds($, 'wordplay', () => read($, wordplay), latest => update($, wordplay, latest))
}
export async function keepWordplay($: EngineInterface, which: Wordplay): Promise<void> {
  await kept.keep(held($), wordplayFrom(which))
}
/** Which it is now. The store is waited for the first time, or a line that is to be left alone would have a word for a moment. */
export async function wordplayNow($: EngineInterface): Promise<Wordplay> {
  return kept.now(held($))
}
export async function lookAtWordplay($: EngineInterface): Promise<void> {
  await kept.lookAgain(held($))
}
