import { expect, test } from 'claude-code/testing'

import { drawnBy, paint } from './pixels'
import { timeAt } from './spent'
import { painter } from './taskbar'
import { everyoneFrom } from './wardrobe'

const DOING = { act: 'idle', task: null, computer: 0, helpers: [], born: 0, room: 5, most: 5, everyone: everyoneFrom(undefined) }

test('out on the taskbar he is drawn by the module that draws him in the app, one line for each new picture', () => {
  const line = painter()(DOING as never, 1) ?? ''
  const [claims, walks, place, busy, ...parts] = line.trim().split(';')

  expect([claims, walks, place, busy]).toEqual(['0', '0', 'right', '0'])
  expect(parts.length > 0 && parts.every(part => part.split(',').length === 5)).toBe(true)
})

test('where the picture gets flipped, the time on his clock is drawn back to front, so that it reads right', () => {
  const draw = (): string[] => drawnBy(() => timeAt(0, 0, '14:37', '#000000')).map(([x, y, w, h]) => [x, y, w, h].join(',')).sort()
  const plain = draw()
  paint.isMirrored = true
  const flipped = drawnBy(() => timeAt(0, 0, '14:37', '#000000')).map(([x, y, w, h]) => [21 - x - w, y, w, h].join(',')).sort()
  paint.isMirrored = false

  expect(flipped).toEqual(plain)
})
