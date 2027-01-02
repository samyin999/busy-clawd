import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Crowd } from '../types'
import { ACROSS, columnsFor } from './cells'
import { holds, keeper, oneOf } from './keeper'
import type { Access } from './keeper'
import { HEIGHT, HELPER_WIDTH, MOST_HELPERS, WIDTH } from './pixels'
import type { Part } from './pixels'

/**
 * What happens in a terminal once there are more minis than fit beside him, which is more than one. As a picture he can be of any
 * size, so there everyone can shrink until all of them fit. Made of characters he can't. It is picked in his wardrobe.
 */
export const CROWD = [
  ['shrink', 'All of them, smaller'],
  ['one', 'Only one, full size'],
] as const
const crowd = atom({ plugin: 'busy-clawd', key: 'crowd' } as const, null as Crowd | null)

/** Which it is, whatever was kept or sent. */
export const crowdFrom: (kept: unknown) => Crowd = oneOf<Crowd>(CROWD)
const kept = keeper({ from: crowdFrom })
function held($: EngineInterface): Access<Crowd> {
  return holds($, 'crowd', () => read($, crowd), latest => update($, crowd, latest))
}
export async function keepCrowd($: EngineInterface, which: Crowd): Promise<void> {
  await kept.keep(held($), crowdFrom(which))
}
/** Which it is now. Nobody waits for the store to say: he has no minis yet as he turns up. */
export async function crowdNow($: EngineInterface): Promise<Crowd> {
  return kept.soFar(held($))
}
export async function lookAtCrowd($: EngineInterface): Promise<void> {
  await kept.lookAgain(held($))
}

// ---- How they fit ----

/** How large everyone is then. At exactly half, a whole pixel of his still is a whole one of the screen in most terminals. */
export const SMALL = 0.5
/** How much smaller or larger they get with each drawing, on the way there. */
const STEP = 1 / 16
export const nextScale = (scale: number, to: number, isStill: boolean): number => (isStill ? to : scale > to ? Math.max(to, scale - STEP) : Math.min(to, scale + STEP))

/** How many columns they need when they are small, if there are this many, and how many of them that is room for. Nothing, if it is no more than there is room for anyway. */
export type Wide = { columns: number; room: number }
export const wideIn = (free: number, room: number): Wide | undefined => {
  const all = Math.min(MOST_HELPERS, Math.floor(((free * ACROSS) / SMALL - WIDTH) / HELPER_WIDTH))
  const columns = Math.max(columnsFor(room), Math.ceil(((WIDTH + all * HELPER_WIDTH) * SMALL) / ACROSS))

  return all > room ? { columns, room: all } : undefined
}

/** How his drawing is put in a place this many columns wide: against its right and lower edge, or its left one with minis to his right, at some size. */
export type Fit = { columns: number; room: number; scale: number; isOnRight?: boolean | undefined }
const leftOf = ({ columns, room, scale, isOnRight }: Fit): number => isOnRight === true ? 0 : columns * ACROSS - (WIDTH + room * HELPER_WIDTH) * scale
const topOf = ({ scale }: Fit): number => HEIGHT * (1 - scale)
const short = (n: number): number => Math.round(n * 1000) / 1000
export const fitted = (parts: readonly Part[], fit: Fit): Part[] =>
  parts.map(([x, y, w, h, color]) => [short(leftOf(fit) + x * fit.scale), short(topOf(fit) + y * fit.scale), short(w * fit.scale), short(h * fit.scale), color])
/** The other way round: what is at this place, in his own pixels. */
export const unfitted = (x: number, y: number, fit: Fit): { x: number; y: number } => ({ x: (x - leftOf(fit)) / fit.scale, y: (y - topOf(fit)) / fit.scale })
