import { atom, read, update } from 'claude-code'
import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { ACROSS, columnsFor, ROWS } from './cells'
import { chosenNow } from './choices'
import { classicNow, visitNow } from './classic'
import { wornNow } from './closet'
import type { Told } from './clawd'
import { waitFor } from './clock'
import { companyNow } from './company'
import { crowdNow, wideIn } from './crowd'
import type { Wide } from './crowd'
import { dialsNow } from './dialled'
import { sizeOf } from './dials'
import { editorNow } from './editor'
import { arrives } from './entrance'
import { nameOf, stageNow } from './falls'
import { fullscreenNow } from './fullscreen'
import { wornInTerminal } from './hatstand'
import { doingNow } from './head'
import { seeWhatHeDoes } from './lookups'
import { movementNow } from './movement'
import { ownFor } from './own'
import { LOWER, rowsFor } from './perch'
import { nothing, PICTURE, pictureHere, pictureNow, PROBE } from './picture'
import { HEIGHT, HELPER_WIDTH, MOST_HELPERS, PER_COLUMN, PER_ROW, WIDTH } from './scenes'
import { filmAhead, filmFor } from './takes'
import { standNow, spotOf } from './stand'
import { FROM_RIGHT, isInBand, roomInClassic, roomInTerminal, styleHere, terminal } from './terminal'

/**
 * Where he stands: beside the message box or, in a terminal's classic layout and in VS Code, on rows of his own above it. Here is how much
 * room there is and what his drawing is given. `clawd.tsx` draws him.
 */

/** What he does and all that was picked for him, for any drawing of him. In VS Code he wears what he wears in the app. Whatever is as it comes is left out. */
async function toldNow($: EngineInterface, isTerminal = false): Promise<Told> {
  const doing = await doingNow($)
  const [worn, movement, most, chosen, dials] = await Promise.all([isTerminal ? wornInTerminal($) : wornNow($), movementNow($), companyNow($), chosenNow($), dialsNow($)])

  return { ...doing, most, ...(await ownFor($, worn, chosen)), ...(movement === 'always' && { moves: true }), ...(Object.keys(chosen).length > 0 && { chosen }), ...(Object.keys(dials).length > 0 && { dials }) }
}

/** How many helpers fit in so much, if each of them takes so much. */
const fitIn = (free: number, each: number): number => Math.max(0, Math.min(MOST_HELPERS, Math.floor(free / each)))
/** Columns kept free at the message box's left end, where the app says `5 subagents working`. */
const WORDS = 30
/** How many helpers fit to his left without coming near those words, at the size that he and they are. */
const roomFor = (messageBox: number, size: number): number => {
  const free = messageBox - WORDS - (WIDTH * size) / PER_COLUMN - 2

  return fitIn(free, (HELPER_WIDTH * size) / PER_COLUMN)
}

/** Where he is drawn in a terminal: how many columns there are for him and whoever is beside him, how many minis fit at full size, and whether those are to his right. */
type Place = { free: number; room: number; isOnRight?: boolean | undefined }
/**
 * How he is there as a picture, if this terminal shows those: how many columns he takes up, what his drawing has to know of it, and what is
 * put behind that. Where it doesn't, it is the same with nothing behind, and while nobody knows yet, with what finds out.
 */
async function pictured($: EngineInterface, e: RenderInput<'BesidePrompt', 'terminal'> | RenderInput<'AbovePrompt', 'terminal'>, { free, room, isOnRight }: Place): Promise<{ columns: number; is: { isPixels?: true; wide?: Wide }; behind?: RenderElement }> {
  const here = await pictureHere($, e.requestId)
  if (here === 'no') return { columns: columnsFor(room), is: {} }
  const { Box, Image } = $.ui.resolve(e)
  if (here === 'asking') {
    return {
      columns: columnsFor(room),
      is: {},
      behind: (
        <Box position="absolute" right={0} bottom={0} width={1} height={1}>
          <Image key={PROBE} source={{ png: nothing() }} columns={1} rows={1} alt=" " />
        </Box>
      ),
    }
  }
  const wide = isOnRight !== true && (await crowdNow($)) === 'shrink' ? wideIn(free, room) : undefined
  const columns = wide?.columns ?? columnsFor(room)
  const picture = pictureNow(columns)

  return {
    columns,
    is: { isPixels: true, ...(wide !== undefined && { wide }) },
    ...(picture !== undefined && {
      behind: (
        <Box position="absolute" right={picture.right} bottom={picture.up} width={picture.columns} height={picture.rows}>
          <Image key={PICTURE} source={{ png: picture.png }} columns={picture.columns} rows={picture.rows} alt=" " />
        </Box>
      ),
    }),
  }
}

/** Beside the message box, or nothing if there is no place for him there. */
export async function besidePrompt($: EngineInterface, e: RenderInput<'BesidePrompt'>): Promise<RenderElement | undefined> {
  if (e.surface !== 'desktop' && e.surface !== 'terminal') return undefined

  const now = await stageNow($)
  if (now.isOff) return undefined
  const { Box, Client } = $.ui.resolve(e)
  const isTerminal = e.surface === 'terminal'
  if (isTerminal && (await fullscreenNow($)) === 'off') {
    // Nobody to see, but someone to notice if he is asked back in another session.
    return (
      <Box width={0} height={0}>
        <Box position="absolute" anchor="above" right={FROM_RIGHT} bottom={0} width={1} height={1}>
          <Client key="lookout" module="./lookout.tsx" width={1} height={1} props={{}} />
        </Box>
      </Box>
    )
  }
  // Only a terminal asks where. In the app the center is where its button to the latest message comes up.
  const side = isTerminal ? await standNow($) : 'right'
  if (isInBand(side, e.viewport)) return undefined
  const { floatColumns, floatRows, maxColumns } = e.props
  const dials = await dialsNow($)
  const size = sizeOf(dials)
  const messageBox = floatColumns - 2 * maxColumns - 3
  const fits = isTerminal ? roomInTerminal(floatColumns) : roomFor(messageBox, size)
  const rows = isTerminal ? rowsFor(floatRows) : (HEIGHT * size) / PER_ROW
  if (fits === undefined || rows === undefined) return undefined
  const { right, room, isOnRight } = spotOf(side, { columns: floatColumns, his: columnsFor(0), mini: HELPER_WIDTH / ACROSS, room: fits, least: FROM_RIGHT })
  const picture = e.surface === 'terminal' ? await pictured($, e, { free: floatColumns - right, room, isOnRight }) : undefined
  const told = await toldNow($, isTerminal && picture?.is.isPixels !== true)
  const way = await arrives($, told.chosen ?? {})
  await seeWhatHeDoes($)
  const columns = picture?.columns ?? ((WIDTH + room * HELPER_WIDTH) * size) / PER_COLUMN
  // He stands on the message box's top edge at every window size, near its right end unless another place was picked in a terminal.
  return (
    <Box width={0} height={0}>
      <Box position="absolute" anchor="above" right={right} bottom={isTerminal ? -LOWER : 0} width={columns} height={rows}>
        {picture?.behind}
        <Client key={nameOf(now)} module="./clawd.tsx" width={columns} height={rows} props={{ ...told, room, ...(isOnRight && { isOnRight }), ...(way !== undefined && { arrives: way }), ...(isTerminal && { rows, style: await styleHere($), ...(terminal.isPlain && { isPlain: true }), ...picture?.is }) }} />
      </Box>
    </Box>
  )
}

/** Whether what is on the screen is read out loud, where a drawing would only be in the way. */
export async function isReadOut($: EngineInterface): Promise<boolean> {
  const { isScreenReader } = await $.session.info().catch(() => ({ isScreenReader: false }))

  return isScreenReader === true
}
/** The band above the message box is the only place in a terminal's classic layout. In the fullscreen one it is for the center and the left, which he can't get to beside the box. */
export async function abovePrompt($: EngineInterface, e: RenderInput<'AbovePrompt', 'terminal'>): Promise<RenderElement | undefined> {
  terminal.isClassic = e.viewport?.isFullscreen === false
  const { isClassic } = terminal
  const [now, side] = await Promise.all([stageNow($), standNow($)])
  if (now.isOff || e.props.hasSurvey || (!isClassic && (!isInBand(side, e.viewport) || (await fullscreenNow($)) === 'off'))) return undefined
  const [here, picked] = await Promise.all([visitNow($), classicNow($)])
  if (isClassic && (here === 'gone' || picked === 'off' || (await isReadOut($)))) return undefined
  // In the fullscreen layout Claude Code says itself how many rows there are to spare, whatever the window has.
  const fits = roomInClassic(e.props.bodyColumns, isClassic ? e.props.maxRows : (e.viewport?.rows ?? 0))
  if (fits === undefined || e.props.maxRows < ROWS) return undefined
  const { Box, Client } = $.ui.resolve(e)
  const { right, room, isOnRight } = spotOf(side, { columns: e.props.bodyColumns, his: columnsFor(0), mini: HELPER_WIDTH / ACROSS, room: fits, least: 0 })
  // What the classic layout has drawn stays in the scrollback, and a picture would as well.
  const picture = isClassic ? undefined : await pictured($, e, { free: e.props.bodyColumns - right, room, isOnRight })
  const told = await toldNow($, picture?.is.isPixels !== true)
  const columns = picture?.columns ?? columnsFor(room)

  return (
    <Box width={e.props.bodyColumns} height={ROWS} justifyContent="flex-end" paddingRight={right}>
      <Box width={columns} height={ROWS}>
      {picture?.behind}
      <Client key={nameOf(now)} module="./clawd.tsx" width={columns} height={ROWS} props={{ ...told, room, ...(isOnRight && { isOnRight }), style: await styleHere($), ...(terminal.isPlain && { isPlain: true }), ...(isClassic && { isUp: here === 'here' }), ...picture?.is }} />
      </Box>
    </Box>
  )
}

// ---- In VS Code ----

/** Goes up when a take of him is over, so that he is drawn again and the next one comes on. */
const reel = atom({ plugin: 'busy-clawd', key: 'reel' } as const, 0)
/** How wide a column of the chat panel is, more or less, in its pixels. */
const EDITOR_COLUMN = 7
/** And how many of those each of his own is there, at the size he comes in. */
const EDITOR_SCALE = 1.5
/** VS Code's chat panel has only the band as well, and shows him there as a film: `takes.ts` makes it. */
export async function inEditor($: EngineInterface, e: RenderInput<'AbovePrompt', 'vscode'>): Promise<RenderElement | undefined> {
  const [now, picked] = await Promise.all([stageNow($), editorNow($)])
  if (now.isOff || picked === 'off' || e.props.hasSurvey) return undefined
  const { Box, Svg } = $.ui.resolve(e)
  const told = await toldNow($)
  const way = await arrives($, told.chosen ?? {})
  await seeWhatHeDoes($)
  await read($, reel)
  const size = sizeOf(told.dials ?? {}) * EDITOR_SCALE
  const room = fitIn(e.props.bodyColumns * EDITOR_COLUMN - WIDTH * size, HELPER_WIDTH * size)
  const { source, due } = filmFor({ ...told, room }, await $.clock.now(), way)
  // The next one is made in the middle of this one, when there is time for it.
  waitFor($, 'films him ahead', due / 2, filmAhead)
  waitFor($, 'films him again', due, () => void update($, reel, takes => takes + 1).catch(() => undefined))

  return (
    <Box justifyContent="flex-end">
      <Svg source={source} width={(WIDTH + room * HELPER_WIDTH) * size} height={HEIGHT * size} alt="Clawd" />
    </Box>
  )
}

/** The rows above the message box with his at the end, as he is to stand on it, or nothing if they are fine as they are. */
export const hisRowLast = <T extends { plugin: string }>(rows: readonly T[]): T[] | undefined => {
  const isHis = ({ plugin }: T): boolean => plugin === 'busy-clawd'
  if (!rows.slice(0, -1).some(isHis)) return undefined

  return [...rows.filter(row => !isHis(row)), ...rows.filter(isHis)]
}
