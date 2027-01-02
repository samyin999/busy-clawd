import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Wordplay } from '../types'
import { holds, keeper, oneOf } from './keeper'
import type { Access } from './keeper'

/**
 * Whether the desktop app's line has a working word, such as “Baking”, where it would only say “Working”, for him to act out. The app
 * has none by itself, so this changes what Claude Code says, and nobody gets that without picking it. It is kept apart from
 * `wordplay.ts`, as a terminal shows those words anyway and there he acts them out unless he is told not to.
 */
export const APP_WORDS = [
  ['off', 'Off'],
  ['on', 'On'],
] as const
const appWords = atom({ plugin: 'busy-clawd', key: 'appWords' } as const, null as Wordplay | null)

/** Which it is, whatever was kept or sent: only this one word changes the line. */
export const appWordsFrom: (kept: unknown) => Wordplay = oneOf<Wordplay>(APP_WORDS)
const kept = keeper({ from: appWordsFrom })
function held($: EngineInterface): Access<Wordplay> {
  return holds($, 'appWords', () => read($, appWords), latest => update($, appWords, latest))
}
export async function keepAppWords($: EngineInterface, which: Wordplay): Promise<void> {
  await kept.keep(held($), appWordsFrom(which))
}
/** Which it is now. The store is waited for the first time, or the line would say “Working” for a moment where a word was asked for. */
export async function appWordsNow($: EngineInterface): Promise<Wordplay> {
  return kept.now(held($))
}
export async function lookAtAppWords($: EngineInterface): Promise<void> {
  await kept.lookAgain(held($))
}
