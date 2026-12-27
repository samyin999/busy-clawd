import type { ClientModule, ClientPointerEvent } from 'claude-code'

import type { Doing, Everyone } from '../types'
import { ACROSS, cells, columnsFor, DOWN, inked, marginFor, ROWS } from './cells'
import type { Style } from './cells'
import { greet, isGreeting, press, step, typing } from './clicks'
import { begin, betweenOf, dropOf, FRAME_MS, FRAMES_PER_TICK, hear, idleOf, isMoving, move, putsOffArriving, settings, stillOf, tick, timekeeper, timeOf } from './motion'
import type { Live } from './motion'
import { paint } from './pixels'
import { deliver } from './post'
import { frame, HEIGHT, HELPER_WIDTH, JUMP, MOST_HELPERS, PER_COLUMN, PER_ROW, WIDTH } from './scenes'
import type { Part } from './scenes'
import { everyoneFrom } from './wardrobe'

/** How many helpers there is room for, and in a terminal what he is made of there, and whether that has no colors. */
type View = { room: number; style?: Style | undefined; isPlain?: boolean | undefined }
type Props = Doing & View & { most?: number; everyone?: Everyone; arrives?: number }

/** Whether he should hold still: the app's own reduced motion, unless the setting asks him to keep moving anyway. */
const isStillWanted = (surface: { isMotionReduced: boolean }): boolean => surface.isMotionReduced && !settings.keepsMoving

const draw =(live: Live, { room, style }: View, isStill: boolean): Part[] => {
  paint.isCoarse = style !== undefined
  paint.isCoarsest = style === 'quarters'
  const shown = isStill && live.shown !== undefined ? { act: live.shown.act, t: 18 } : live.shown
  const helpers = isStill ? live.helpers.map(helper => ({ ...helper, age: 60, isBlinking: false, ...(helper.leaving !== undefined && { leaving: helper.cut === undefined ? JUMP : 3 }) })) : typing(live)
  greet(live, isStill)
  const between = isStill ? stillOf(live) : betweenOf(live)

  return frame(live.scene, isStill ? 18 : timeOf(live), live.computer, shown, { helpers, room, most: live.most, tiny: isStill ? live.tiny.map(one => ({ ...one, age: 60, isBlinking: false })) : live.tiny }, dropOf(live), isStill ? undefined : idleOf(live), !isStill && live.lids.shut > 0, between)
}

/** Each drawn Clawd's own progress, kept beside its surface because a surface's state is read-only. */
const lives = new WeakMap<object, { live: Live; view: View }>()
/** What there is to see of a drawing, to tell whether anything changed. In a terminal much of it is too small to. */
const seen = (parts: readonly Part[], { room, style, isPlain }: View): string => JSON.stringify(style === undefined ? parts : cells(parts, room, style, isPlain))
/** A press in a terminal, where the app would report it. */
const asInApp = (event: ClientPointerEvent, { room }: View): ClientPointerEvent => ({
  ...event,
  fine: { x: ((event.fine?.x ?? event.x + 0.5) * ACROSS - marginFor(room)) / PER_COLUMN, y: ((event.fine?.y ?? event.y + 0.5) * DOWN) / PER_ROW },
})

/** What was last drawn, and how it was looked at then. */
type Drawn = { parts: Part[]; view: View }

const Clawd: ClientModule<Props, Drawn> = ({ room, style, isPlain, most, everyone: kept, arrives, ...doing }, surface) => {
  const { Box, Text } = surface.elements
  const everyone = everyoneFrom(kept)
  let mine = lives.get(surface)

  if (mine === undefined) {
    const fresh = { live: begin(doing, everyone, arrives, most), view: { room, style, isPlain } as View }
    const { live } = fresh
    mine = fresh
    lives.set(surface, fresh)
    let drawn = ''
    let frames = 0
    const isOnTime = timekeeper(performance.now())
    surface.every(FRAME_MS, () => {
      const isLate = !isOnTime(performance.now())
      if (isLate && putsOffArriving(live)) return
      frames = (frames + 1) % FRAMES_PER_TICK
      const isStill = isStillWanted(surface)
      // He only passes the time while there is someone to see it, and motion is welcome.
      if (frames === 0) tick(live, surface.isWindowFocused && !isStill, fresh.view.room)
      deliver(live, fresh.view.room, isStill)
      move(live, fresh.view.room, isStill)
      step(live, isStill)
      if (isLate) return
      // Between ticks there is only something new to draw while someone is on the move.
      if (frames !== 0 && !isMoving(live) && !isGreeting(live)) return
      const parts = draw(live, fresh.view, isStill)
      const key = seen(parts, fresh.view)

      if (key !== drawn) {
        drawn = key
        surface.setState({ parts, view: fresh.view })
      }
    })
    surface.onPointer(event =>
      press(
        live,
        fresh.view.room,
        fresh.view.style === undefined ? event : asInApp(event, fresh.view),
        () => draw(live, fresh.view, isStillWanted(surface)),
        () => surface.post({ wardrobe: true }),
      ),
    )
  } else {
    mine.live.wants = everyone
    mine.live.most = most ?? MOST_HELPERS
    hear(mine.live, doing)
  }

  // A resize moves his own left edge, so what was drawn for the old width is no use.
  mine.view = { room, style, isPlain }
  const last = surface.state
  const parts = last?.view.room === room && last.view.style === style ? last.parts : draw(mine.live, mine.view, isStillWanted(surface))

  if (style !== undefined) {
    return (
      <Box flexDirection="column" width={columnsFor(room)} height={ROWS}>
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
      {parts.map(([x, y, across, down, color]) => (
        <Box
          position="absolute"
          left={x / PER_COLUMN}
          top={y / PER_ROW}
          width={across / PER_COLUMN}
          height={down / PER_ROW}
          backgroundColor={color}
        />
      ))}
    </Box>
  )
}

export default Clawd
