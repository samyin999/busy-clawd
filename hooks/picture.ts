import type { EngineInterface } from 'claude-code'

import type { Material } from '../types'
import { ACROSS, DOWN, ROWS } from './cells'
import type { Part } from './pixels'
import { pngOf, SHARP } from './png'
import type { Sharpness } from './png'
import { lookAtPicked } from './settings'
import { materialNow } from './style'
import { styleHere, terminal } from './terminal'
import { isSince } from './version'

/**
 * He as a real picture, in a terminal that shows them. `clawd.tsx` still works out all he does and hears every click, but may not
 * hold a picture. So it sends each drawing here, and the picture is put behind it, where it leaves everything blank.
 */

/** How much of his place the picture takes up, in characters: how large it is, how far from the right edge, and how many rows up he stands. What it covers can't be read, so it is no larger than it has to be. */
export type Size = { columns: number; rows: number; right: number; up: number }
/**
 * One drawing, as it is sent, in a place `all` columns wide. `asks` counts the right-clicks on him, `looks` how often he wants
 * what was picked looked up, and `did` is the silly thing he is at: a drawing right behind such a message would take its place otherwise. */
export type Sent = Size & { parts: readonly Part[]; all: number; asks: number; looks: number; did?: number }

/** The size that has all of this in it. */
export const sizeOf = (parts: readonly Part[], all: number, up: number): Size => {
  if (parts.length === 0) return { columns: 1, rows: 1, right: 0, up }
  const within = (n: number, least: number, most: number): number => Math.max(least, Math.min(most, n))
  const from = within(Math.floor(Math.min(...parts.map(([x]) => x)) / ACROSS), 0, all - 1)
  const to = within(Math.ceil(Math.max(...parts.map(([x, , w]) => x + w)) / ACROSS), from + 1, all)

  return { columns: to - from, rows: within(ROWS - Math.floor(Math.min(...parts.map(([, y]) => y)) / DOWN), 1, ROWS), right: all - to, up }
}
/** For so many drawings it stays as large as it was, since another size takes longer to draw than another picture. */
const HOLDS = 45
export type Held = Size & { spare: number }
/** The next size: larger at once, and smaller only once that has been enough for a while. */
export const nextSize = (held: Held | undefined, needed: Size): Held => {
  if (held === undefined) return { ...needed, spare: 0 }
  const right = Math.min(held.right, needed.right)
  const both = { columns: Math.max(held.right + held.columns, needed.right + needed.columns) - right, rows: Math.max(held.rows, needed.rows), right, up: needed.up }
  const isEnough = both.columns === needed.columns && both.rows === needed.rows
  if (!isEnough && held.spare >= HOLDS) return { ...needed, spare: 0 }
  const isMore = both.columns > held.columns || both.rows > held.rows

  return { ...both, spare: isEnough || isMore ? 0 : held.spare + 1 }
}

/** What came last, and what the picture there now was drawn with. */
let latest: (Size & { png: string; parts: readonly Part[]; all: number }) | undefined
let drawn: Size | undefined
const isSame = (one: Size | undefined, other: Size): boolean => one?.columns === other.columns && one.rows === other.rows && one.right === other.right && one.up === other.up

/**
 * How many pixels of the screen each of his is. Terminals blur what they scale, so the picture has exactly as many as the
 * characters it covers. Where nobody says how large those are, such as in tmux, it is scaled after all.
 */
let sharpness: Sharpness = [SHARP, SHARP]
/** No character is larger than this, in pixels. */
const LARGEST = 256
/** Asked for as he is drawn, which has Claude Code draw him again once it changes, such as with another font size. */
async function lookAtCharacters($: EngineInterface): Promise<void> {
  const { value } = await $.state.get({ plugin: 'engine', key: 'cellPixels' }).catch(() => ({ value: undefined }))
  const isKnown = value !== undefined && [value.width, value.height].every(n => n >= 1 && n <= LARGEST)
  const [across, down] = isKnown ? [value.width / ACROSS, value.height / DOWN] : [SHARP, SHARP]
  if (across === sharpness[0] && down === sharpness[1]) return
  sharpness = [across, down]
  if (latest !== undefined) latest.png = pictured(latest.parts, latest.all, latest)
}

/** The Claude Code this was made with. One that doesn't take a picture beside the message box would leave him out altogether. */
const SINCE = [2, 1, 358] as const
let isNew: Promise<boolean> | undefined
/**
 * Whether this terminal shows pictures. Its name doesn't always tell, and Claude Code shows none in a session in the background, in any
 * terminal. So Claude Code is asked, which has asked the terminal: it only takes a new picture where it shows them.
 * Until it does he is made of characters, with one empty picture, a single character large, to ask it with.
 */
/** With nothing picked it is only asked for so many times: a terminal that shows pictures says so within a few seconds. */
const MOST_ASKED = 20
let isShown = false
let asking: ReturnType<EngineInterface['clock']['after']> | undefined
let asks = 0
/** How long it is until it is asked again, in milliseconds: soon for the first few times, and then only now and then. */
const SOON = 100
const LATER = 5000
const FIRST_FEW = 15
export const PROBE = 'probe'
/** For so long every picture may be turned down, such as while the window changes, before he is made of characters again, in milliseconds. He is not to be seen until then. */
const PUTS_UP_WITH = 1500
/** Since when that is so, if the last one was. */
let refusedAt: number | undefined
async function ask($: EngineInterface, requestId: string): Promise<void> {
  const { deny } = await $.ui.blit({ requestId, key: PROBE, source: { png: nothing() } })
  if (deny !== undefined) return
  isShown = true
  asks = 0
  refusedAt = undefined
  $.ui.invalidate('ui.render')
}
function askSoon($: EngineInterface, requestId: string, isPicked: boolean): void {
  if (asking !== undefined || isShown || (!isPicked && asks >= MOST_ASKED)) return
  asking = $.clock.after(asks < FIRST_FEW ? SOON : LATER, () => {
    asks += 1
    void ask($, requestId)
      .catch(() => undefined)
      .then(async () => {
        asking = undefined
        const picked = await materialNow($)
        if (isWanted(picked)) askSoon($, requestId, picked === 'pixels')
      })
      .catch(() => undefined)
  })
}
/** He is one wherever he can be, unless somebody picked what he is to be made of. */
const isWanted = (picked: Material): boolean => picked === 'pixels' || picked === 'auto'
/** As he turns into a picture or back he has other things on and other things to do, which are read from another folder. */
function turnInto($: EngineInterface, isPictured: boolean): void {
  if (terminal.isPictured === isPictured) return
  terminal.isPictured = isPictured
  void lookAtPicked($).catch(() => undefined)
}
/** Whether he is a picture here, or whether that is still to be found out. */
export async function pictureHere($: EngineInterface, requestId: string): Promise<'no' | 'asking' | 'yes'> {
  const picked = await materialNow($)
  await styleHere($)
  if (!isWanted(picked) || terminal.isPlain || !(await (isNew ??= isSince($, SINCE)))) {
    turnInto($, false)
    return 'no'
  }
  await lookAtCharacters($)
  askSoon($, requestId, picked === 'pixels')
  turnInto($, isShown)

  return isShown ? 'yes' : picked === 'auto' && asks >= MOST_ASKED ? 'no' : 'asking'
}
/** What to draw behind him, if there is anything yet. */
export const pictureNow = (all: number): (Size & { png: string }) | undefined => {
  if (latest === undefined || latest.right + latest.columns > all) return undefined
  drawn = { columns: latest.columns, rows: latest.rows, right: latest.right, up: latest.up }

  return latest
}

export const PICTURE = 'picture'
const base64 = (bytes: Uint8Array): string => btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''))
/** What is within this part of his place, which is `all` columns wide. */
const pictured = (parts: readonly Part[], all: number, { columns, rows, right }: Size): string =>
  base64(pngOf(parts, { x: (all - right - columns) * ACROSS, y: (ROWS - rows) * DOWN, w: columns * ACROSS, h: rows * DOWN }, sharpness))
/** What is within this part of a drawing as a picture of its own, as sharp as he is, and how many characters it takes up. */
export const pictureOf = (parts: readonly Part[], { columns, rows }: Pick<Size, 'columns' | 'rows'>): { png: string; columns: number; rows: number } => ({ png: pictured(parts, columns, { columns, rows, right: 0, up: 0 }), columns, rows })
/** A picture with nothing in it. */
let empty: string | undefined
export const nothing = (): string => (empty ??= base64(pngOf([], { x: 0, y: 0, w: 1, h: 2 })))
const isSent = (data: unknown): data is { picture: Sent } => {
  const { picture } = Object(data) as { picture?: Partial<Sent> }

  return Array.isArray(picture?.parts) && [picture.columns, picture.rows, picture.right, picture.up, picture.all, picture.asks, picture.looks].every(Number.isInteger)
}
let [asked, looked] = [0, 0]
/** Takes a drawing, and says what came with it: whether he was right-clicked since the last one, or wants something looked up, and what silly thing he is at. Nothing if it isn't one. */
export function takePicture($: EngineInterface, requestId: string, data: unknown): { isAsked: boolean; isLooking: boolean; did?: number | undefined } | undefined {
  if (!isSent(data)) return undefined
  const { parts, all, asks, looks, did, columns, rows, right, up } = data.picture
  const size = { columns, rows, right, up }
  latest = { ...size, parts, all, png: pictured(parts, all, size) }
  void show($, requestId, latest).catch(() => undefined)
  const news = { isAsked: asks > asked, isLooking: looks > looked, did }
  asked = asks
  looked = looks

  return news
}
async function show($: EngineInterface, requestId: string, { png, ...size }: Size & { png: string }): Promise<void> {
  // Only a new picture of the same size can take the place of the last. For anything else his whole place is drawn again.
  if (!isSame(drawn, size)) return $.ui.invalidate('ui.render')
  const { deny } = await $.ui.blit({ requestId, key: PICTURE, source: { png } })
  if (deny === undefined) {
    refusedAt = undefined
    return
  }
  const now = await $.clock.now()
  refusedAt ??= now
  if (now - refusedAt >= PUTS_UP_WITH) isShown = false
  $.ui.invalidate('ui.render')
}
