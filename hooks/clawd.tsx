import type { ClientModule, ClientPointerEvent, ClientSurface } from 'claude-code'

import type { Doing, Everyone } from '../types'
import { ACROSS, cells, columnsFor, DOWN, inked, marginFor, ROWS } from './cells'
import type { Style } from './cells'
import { greet, isGreeting, press, step, typing } from './clicks'
import { fitted, nextScale, SMALL, unfitted } from './crowd'
import type { Fit, Wide } from './crowd'
import { begin, betweenOf, dropOf, FRAME_MS, FRAMES_PER_TICK, goOnMoving, hear, idleOf, isMoving, move, putsOffArriving, stillOf, stillTimeOf, tick, timekeeper, timeOf } from './motion'
import type { Live } from './motion'
import { STILL_PAGE } from './nap'
import { nextSize, sizeOf } from './picture'
import type { Held } from './picture'
import { bestUp, perched, SETTLES, slide } from './perch'
import type { Perch } from './perch'
import { fitting, paint } from './pixels'
import { deliver } from './post'
import type { Chosen } from './repertoire'
import { frame, HEIGHT, HELPER_WIDTH, JUMP, MOST_HELPERS, PER_COLUMN, PER_ROW, WIDTH } from './scenes'
import type { Part } from './scenes'
import { TINY_HOPS } from './tiny'
import { everyoneFrom } from './wardrobe'

/** How many helpers there is room for, in a terminal what he is made of there, whether that has no colors, how many rows he has to go up and down in, and, where he only comes by, whether he is to be there, whether he is a picture there, how many more fit if everyone shrinks then, and whether he moves whatever was asked for. */
type View = { room: number; style?: Style | undefined; isPlain?: boolean | undefined; rows?: number | undefined; isUp?: boolean | undefined; isPixels?: boolean | undefined; wide?: Wide | undefined; moves?: boolean | undefined }
/** Whether he is to hold still, because less motion was asked for and nobody picked that he moves all the same. */
const holdsStill = ({ isMotionReduced }: { readonly isMotionReduced: boolean }, { moves }: View): boolean => isMotionReduced && moves !== true
type Props = Doing & View & { most?: number; everyone?: Everyone; arrives?: number; chosen?: Chosen }

const draw = (live: Live, { room, style, isPixels }: View, isStill: boolean): Part[] => {
  paint.isCoarse = style !== undefined && isPixels !== true
  paint.isCoarsest = paint.isCoarse && style === 'quarters'
  const shown = isStill && live.shown !== undefined ? { act: live.shown.act, t: live.shown.act === 'zeds' ? STILL_PAGE : 18 } : live.shown
  const helpers = isStill ? live.helpers.map(helper => ({ ...helper, age: 60, isBlinking: false, ...(helper.leaving !== undefined && { leaving: helper.cut === undefined ? JUMP : 3 }) })) : typing(live)
  greet(live, isStill)
  const between = isStill ? stillOf(live) : betweenOf(live)

  return frame(live.scene, isStill ? stillTimeOf(live) : timeOf(live), live.computer, shown, { helpers, room, most: live.most, tiny: isStill ? live.tiny.map(one => ({ ...one, age: 60, isBlinking: false, ...(one.leaving !== undefined && { leaving: TINY_HOPS }) })) : live.tiny }, dropOf(live), isStill ? undefined : idleOf(live), !isStill && live.lids.shut > 0, between)
}

/** How far he comes up from behind the message box in a frame, or goes down there, where he only comes by. */
const RISES = 6
/** All of it this much further down, but for what is behind the message box then. */
const lower = (parts: Part[], by: number): Part[] => (by === 0 ? parts : parts.flatMap(([x, y, w, h, color]): Part[] => (y + by < HEIGHT ? [[x, y + by, w, Math.min(h, HEIGHT - y - by), color]] : [])))

/** Each drawn Clawd's own progress, kept beside its surface because a surface's state is read-only. */
/** In the fullscreen layout he has a `perch`, and in the classic one he is so many of his pixels too `low`: never both. */
/** As a picture he also has the size of that, how large he is in it, and how often he was right-clicked. */
type Life = { live: Live; view: View; perch?: Perch; low: number; held?: Held; scale: number; asks: number }
/** Whether there are more minis than fit at full size. It lasts until the last of them that wouldn't has gone, or come closer. */
const isCrowd = ({ live, view: { room, wide } }: Life): boolean => wide !== undefined && (Math.min(live.helpers.length, live.most) > room || live.helpers.some(({ place, risen }) => risen > 0 && place > room - 1))
/** How many minis there is room for just now. */
const roomNow = (life: Life): number => (isCrowd(life) || life.scale < 1 ? (life.view.wide?.room ?? life.view.room) : life.view.room)
const fitNow = (life: Life): Fit => ({ columns: life.view.wide?.columns ?? columnsFor(life.view.room), room: roomNow(life), scale: life.scale })
const lives = new WeakMap<object, Life>()
/** What there is to see of a drawing, to tell whether anything changed. In a terminal much of it is too small to. */
const seen = (parts: readonly Part[], { room, style, isPlain, isPixels }: View): string => JSON.stringify(style === undefined || isPixels === true ? parts : cells(parts, room, style, isPlain))
/** How many rows there are over him in a terminal, as high up as he is now. */
const overHim = ({ rows = ROWS }: View, perch?: Perch): number => Math.max(0, rows - ROWS - (perch?.up ?? 0))
/** A press on the picture, where the app would report it. */
const onPicture = (event: ClientPointerEvent, life: Life): ClientPointerEvent => {
  const { x, y } = unfitted((event.fine?.x ?? event.x + 0.5) * ACROSS, ((event.fine?.y ?? event.y + 0.5) - overHim(life.view, life.perch)) * DOWN, fitNow(life))

  return { ...event, fine: { x: x / PER_COLUMN, y: y / PER_ROW } }
}
/** The same where he is made of characters. */
const asInApp = (event: ClientPointerEvent, view: View, perch?: Perch): ClientPointerEvent => ({
  ...event,
  fine: { x: ((event.fine?.x ?? event.x + 0.5) * ACROSS - marginFor(view.room)) / PER_COLUMN, y: (((event.fine?.y ?? event.y + 0.5) - overHim(view, perch)) * DOWN) / PER_ROW },
})

/** To three decimals, as the app has it: any more only make the drawing longer. */
const short = (n: number): number => Math.round(n * 1000) / 1000
/**
 * How long a box is that goes from one place to another, in columns or rows, with a `hair` more. The app cuts every place and
 * size off at a 64th of a pixel on the screen, so where one box ends just halfway and the next begins there, they would come
 * apart by a whole one, such as at 125% scaling: his ears off his head, or a line through his hat.
 */
const lengthOf = (from: number, to: number, hair: number): number => short(short(to) - short(from) + hair)

/** What was last drawn, and how it was looked at then. */
type Drawn = { parts: Part[]; view: View }

const Clawd: ClientModule<Props, Drawn> = ({ room, style, isPlain, rows, isUp, isPixels, wide, moves, most, everyone: kept, arrives, chosen, ...doing }, surface) => {
  const { Box, Text } = surface.elements
  const everyone = everyoneFrom(kept)
  let mine = lives.get(surface)

  if (mine === undefined) {
    const fresh: Life = { live: begin(doing, everyone, arrives, most, chosen, Date.now()), view: { room, style, isPlain, rows, isUp, isPixels, wide, moves }, low: 0, scale: 1, asks: 0 }
    if (isUp === true && !holdsStill(surface, fresh.view)) fresh.low = HEIGHT
    const { live } = fresh
    mine = fresh
    lives.set(surface, fresh)
    let drawn = ''
    let stood = 0
    let age = 0
    let frames = 0
    let asked = 0
    /** What is around him, counted from where his place would begin if it weren't any wider. */
    const besideOthers = (): ClientSurface['beneath'] | undefined => {
      const more = fitNow(fresh).columns - columnsFor(fresh.view.room)

      return more === 0 ? surface.beneath : surface.beneath?.map(one => ({ ...one, x: one.x - more }))
    }
    /** How high up he does best to stand, with what is there now. */
    const best = (): number => bestUp(besideOthers(), fresh.view.room, fresh.view.rows ?? ROWS, live.helpers.length > 0)
    const isOnTime = timekeeper(performance.now())
    surface.every(FRAME_MS, () => {
      const isLate = !isOnTime(performance.now())
      if (isLate && putsOffArriving(live)) return
      frames = (frames + 1) % FRAMES_PER_TICK
      // For the clock he has while he is out of usage.
      live.now = Date.now()
      const isStill = holdsStill(surface, fresh.view)
      // He only passes the time while there is someone to see it, and motion is welcome.
      if (frames === 0) tick(live, surface.isWindowFocused && !isStill, roomNow(fresh))
      deliver(live, roomNow(fresh), isStill)
      move(live, roomNow(fresh), isStill)
      step(live, isStill)
      const { low, scale } = fresh
      fresh.scale = nextScale(scale, isCrowd(fresh) ? SMALL : 1, isStill)
      if (fresh.view.isUp !== undefined) fresh.low = isStill ? 0 : Math.max(0, Math.min(HEIGHT, low + (fresh.view.isUp ? -RISES : RISES)))
      else if (fresh.view.style !== undefined) {
        age += 1
        if (fresh.perch === undefined || age <= SETTLES) fresh.perch = perched(best())
        else slide(fresh.perch, best(), isStill)
      }
      if (isLate) return
      // Between ticks there is only something new to draw while someone is on the move.
      const up = fresh.perch?.up ?? 0
      if (frames !== 0 && !isMoving(live) && !isGreeting(live) && up === stood && fresh.low === low && fresh.scale === scale && fresh.asks === asked && (fresh.held?.spare ?? 0) === 0) return
      const drawing = lower(draw(live, { ...fresh.view, room: roomNow(fresh) }, isStill), fresh.low)
      const parts = fresh.view.isPixels === true ? fitted(fitting(drawing), fitNow(fresh)) : drawing
      const key = `${up} ${seen(parts, fresh.view)}`
      stood = up
      if (fresh.view.isPixels === true) {
        const size = nextSize(fresh.held, sizeOf(parts, fitNow(fresh).columns, up))
        const isResized = fresh.held?.columns !== size.columns || fresh.held.rows !== size.rows || fresh.held.right !== size.right
        fresh.held = size
        if (`pixels ${key}` === drawn && !isResized && fresh.asks === asked) return
        drawn = `pixels ${key}`
        asked = fresh.asks
        const { spare: _, ...its } = size
        surface.post({ picture: { ...its, all: fitNow(fresh).columns, asks: fresh.asks, parts } })
        return
      }

      if (key !== drawn) {
        drawn = key
        surface.setState({ parts, view: fresh.view })
      }
    })
    surface.onPointer(event =>
      press(
        live,
        roomNow(fresh),
        fresh.view.isPixels === true ? onPicture(event, fresh) : fresh.view.style === undefined ? event : asInApp(event, fresh.view, fresh.perch),
        () => draw(live, { ...fresh.view, room: roomNow(fresh) }, holdsStill(surface, fresh.view)),
        () => (fresh.view.isPixels === true ? void (fresh.asks += 1) : surface.post({ wardrobe: true })),
      ),
    )
  } else {
    mine.live.wants = everyone
    mine.live.most = most ?? MOST_HELPERS
    mine.live.chosen = chosen ?? {}
    hear(mine.live, doing)
    if (moves === true && holdsStill(surface, mine.view)) goOnMoving(mine.live)
  }

  // A resize moves his own left edge, so what was drawn for the old width is no use.
  mine.view = { room, style, isPlain, rows, isUp, isPixels, wide, moves }
  const last = surface.state
  const parts = last?.view.room === room && last.view.style === style ? last.parts : lower(draw(mine.live, mine.view, holdsStill(surface, mine.view)), mine.low)

  // The picture is behind this, and shows wherever this is blank.
  if (isPixels === true) return <Box width={wide?.columns ?? columnsFor(room)} height={Math.max(ROWS, rows ?? ROWS)} />
  if (style !== undefined) {
    return (
      <Box flexDirection="column" width={columnsFor(room)} height={Math.max(ROWS, rows ?? ROWS)} paddingTop={overHim(mine.view, mine.perch)}>
        {cells(parts, room, style, isPlain).map(row => (
          <Box height={1}>
            {row.map(inked).map(({ text, ...colors }) => (
              <Text {...colors}>{text}</Text>
            ))}
          </Box>
        ))}
      </Box>
    )
  }
  const width = WIDTH + room * HELPER_WIDTH

  return (
    <Box width={width / PER_COLUMN} height={HEIGHT / PER_ROW}>
      {fitting(parts).map(([x, y, across, down, color]) => (
        <Box
          position="absolute"
          left={short(x / PER_COLUMN)}
          top={short(y / PER_ROW)}
          width={lengthOf(x / PER_COLUMN, (x + across) / PER_COLUMN, 0.003)}
          height={lengthOf(y / PER_ROW, (y + down) / PER_ROW, 0.001)}
          backgroundColor={color}
        />
      ))}
    </Box>
  )
}

export default Clawd
