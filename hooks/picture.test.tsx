import type { On } from 'claude-code'
import { expect, mock } from 'claude-code/testing'

import { BLOCKS, columnsFor, ROWS } from './cells'
import { test } from './patient'
import { nextSize, sizeOf } from './picture'
import { CLAY, INK } from './pixels'
import type { Part } from './pixels'
import { fitted, unfitted, wideIn } from './crowd'
import { packed, pngOf, SHARP } from './png'
import { goesWith } from './words'

// He as a real picture: that it is a PNG that shows what he looks like, when he is one, and what is there if he can't be.

/** Unpacks what `packed` makes, by the book and not the way it is made: fixed codes, and repeats from any distance. */
const unpacked = (data: readonly number[]): number[] => {
  let at = 16
  const bit = (): number => ((data[at >> 3] ?? 0) >> (at++ & 7)) & 1
  const plain = (n: number): number => Array.from({ length: n }, (_, i) => bit() << i).reduce((a, b) => a + b, 0)
  const code = (n: number, from = 0): number => Array.from({ length: n }).reduce<number>(all => (all << 1) | bit(), from)
  const symbol = (): number => {
    const seven = code(7)
    if (seven < 24) return 256 + seven
    const eight = code(1, seven)
    if (eight < 192) return eight - 48
    return eight < 200 ? 280 + eight - 192 : 144 + code(1, eight) - 400
  }
  const base = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258]
  const more = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0]
  expect(plain(3)).toBe(3)
  const out: number[] = []
  for (let one = symbol(); one !== 256; one = symbol()) {
    if (one < 256) out.push(one)
    else {
      const long = (base[one - 257] ?? 0) + plain(more[one - 257] ?? 0)
      expect(code(5)).toBe(0)
      for (let i = 0; i < long; i++) out.push(out.at(-1) ?? 0)
    }
  }

  return out
}
const pieces = (png: Uint8Array): Map<string, number[]> => {
  const all = new Map<string, number[]>()
  for (let at = 8; at < png.length; ) {
    const long = [0, 1, 2, 3].reduce((sum, i) => sum * 256 + (png[at + i] ?? 0), 0)
    all.set(String.fromCharCode(...png.slice(at + 4, at + 8)), [...png.slice(at + 8, at + 8 + long)])
    at += 12 + long
  }

  return all
}
/** The color of every pixel in it, by rows, and nothing where it is see-through. */
const pixelsOf = (png: Uint8Array): (string | undefined)[][] => {
  const all = pieces(png)
  const size = all.get('IHDR') ?? []
  const [width, height] = [(size[2] ?? 0) * 256 + (size[3] ?? 0), (size[6] ?? 0) * 256 + (size[7] ?? 0)]
  const raw = unpacked(all.get('IDAT') ?? [])
  expect(raw).toHaveLength((width + 1) * height)
  const colors = all.get('PLTE') ?? []
  const above = Array.from({ length: width }, () => 0)

  return Array.from({ length: height }, (_, row) =>
    above.map((_, i) => {
      const dot = (above[i] = ((above[i] ?? 0) + (raw[row * (width + 1) + 1 + i] ?? 0)) & 255)
      return dot === 0 ? undefined : `#${colors.slice(dot * 3, dot * 3 + 3).map(one => one.toString(16).padStart(2, '0')).join('')}`
    }),
  )
}

test('whatever is packed comes out again, however often a byte repeats', () => {
  for (let long = 1; long < 600; long++) expect(unpacked(packed(Uint8Array.from({ length: long }, () => 200)))).toHaveLength(long)
  const mixed = Uint8Array.from({ length: 5000 }, (_, i) => (i % 700 < 300 ? 7 : (i * 37) & 255))
  expect(unpacked(packed(mixed))).toEqual([...mixed])
})

test('the picture has every rectangle where it belongs, the last in front, and nothing where there is none', () => {
  const parts: Part[] = [[4, 2, 6, 4, CLAY], [6, 3, 1, 1.5, INK], [-3, 0, 4, 1, INK]]
  const dots = pixelsOf(pngOf(parts, { x: 0, y: 0, w: 12, h: 8 }))
  expect([dots.length, dots[0]?.length]).toEqual([8 * SHARP, 12 * SHARP])
  const at = (x: number, y: number): string | undefined => dots[y * SHARP]?.[x * SHARP]
  expect([at(0, 0), at(1, 0), at(4, 2), at(6, 3), at(9.75, 5.75), at(10, 5), at(6, 4.25), at(6, 4.5)]).toEqual([INK, undefined, CLAY, INK, CLAY, undefined, INK, CLAY])
})

test('it has as many pixels as the screen has for it, and what touches still does if his own are not a whole number of those', () => {
  const parts: Part[] = Array.from({ length: 24 }, (_, i) => [i / 2, 0, 0.5, 8, i % 2 === 0 ? CLAY : INK])
  for (const [width, height] of [[17, 34], [9, 19], [16, 32], [21, 45]] as const) {
    const dots = pixelsOf(pngOf(parts, { x: 0, y: 0, w: 12, h: 8 }, [width / 4, height / 8]))
    expect([dots.length, dots[0]?.length]).toEqual([height, width * 3])
    expect(dots.flat().includes(undefined)).toBe(false)
  }
})

test('it is as large as it has to be at once, and gets smaller only after a while', () => {
  const small = sizeOf([[60, 24, 24, 24, CLAY]], columnsFor(0), 0)
  const large = sizeOf([[0, 0, 96, 48, CLAY]], columnsFor(0), 0)
  expect([small, large]).toEqual([{ columns: 6, rows: 3, right: 3, up: 0 }, { columns: columnsFor(0), rows: ROWS, right: 0, up: 0 }])
  let held = nextSize(nextSize(undefined, small), large)
  expect(held).toMatchObject(large)
  for (let i = 0; i < 20; i++) held = nextSize(held, small)
  expect(held).toMatchObject(large)
  for (let i = 0; i < 40; i++) held = nextSize(held, small)
  expect(held).toMatchObject(small)
})

const beside = () =>
  ({
    plugin: 'busy-clawd',
    component: 'BesidePrompt',
    requestId: 'site:beside-prompt',
    props: { maxColumns: 50, floatRows: 8, floatColumns: 40, isWorking: false, view: {} },
    surface: 'terminal',
  }) as const
/** A terminal he is in, with what was sent to it. While there is a `deny` every picture is turned down. */
const engine = (on: On, variables: Record<string, string>, { style = 'pixels', deny, base, ...kept }: { style?: string; deny?: string; base?: string; crowd?: string; company?: number; outfit?: object } = {}) => {
  const seen = { sent: [] as string[], opened: 0, deny, clock: mock.clock(on, { now: 1_000_000 }) }
  mock.env(on, variables)
  mock.store(on, { style, ...kept })
  if (base !== undefined) on('session.version', () => ({ value: { version: base, base } }) as never)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.message', (_, e, next) => next(e))
  on('ui.open', () => {
    seen.opened += 1
    return { value: { isPlaced: true } }
  })
  on('ui.blit', (_, e) => {
    if (e.key === 'picture' && 'source' in e && 'png' in e.source) seen.sent.push(e.source.png)
    return { value: seen.deny === undefined ? {} : { deny: seen.deny } } as never
  })
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('agent.list', () => ({ value: [] }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))

  return seen
}
const GHOSTTY = { TERM: 'xterm-ghostty' }
type Ui = {
  advance: (ms: number) => Promise<unknown>
  findAll: (query: { type: 'Text' | 'Image'; in?: string }) => Promise<readonly { text: string; key?: string | undefined; props: Record<string, unknown> }[]>
}
const wait = async (ui: Ui, { clock }: { clock: ReturnType<typeof mock.clock> }, tenths: number): Promise<void> => {
  for (let i = 0; i < tenths; i++) {
    await clock.advance(100)
    await ui.advance(100)
  }
}
const imageOf = async (ui: Ui): Promise<{ png: string; columns: number; rows: number } | undefined> => {
  const props = (await ui.findAll({ type: 'Image' })).find(({ key }) => key === 'picture')?.props as { source: { png: string }; columns: number; rows: number } | undefined
  return props && { png: props.source.png, columns: props.columns, rows: props.rows }
}
const textOf = async (ui: Ui): Promise<string> => (await ui.findAll({ type: 'Text', in: 'clawd-0' })).map(({ text }) => text).join('')

test('he is a picture where that was picked, and moves without being drawn afresh', async ($, on) => {
  const seen = engine(on, GHOSTTY)
  const ui = await $.ui.mount(beside())
  await $.turn.start({ text: 'hi', turnId: 't1' })
  await wait(ui, seen, 40)
  const image = await imageOf(ui)
  expect(await textOf(ui)).toBe('')
  const dots = pixelsOf(Uint8Array.from(atob(image?.png ?? ''), one => one.charCodeAt(0)))
  expect([dots[0]?.length, dots.length]).toEqual([(image?.columns ?? 0) * 4 * SHARP, (image?.rows ?? 0) * 8 * SHARP])
  expect(dots.flat()).toContain(CLAY)
  expect(new Set(seen.sent).size > 5).toBe(true)
  await ui.unmount()
})

test('the picture has exactly the pixels of the characters it covers, and follows another font size', async ($, on) => {
  const seen = engine(on, GHOSTTY)
  let cell: { width: number; height: number } | undefined = { width: 17, height: 35 }
  on('state.get', { plugin: 'engine', key: 'cellPixels' }, () => ({ value: { value: cell, version: 1 } }))
  const ui = await $.ui.mount(beside())
  await wait(ui, seen, 40)
  const perCharacter = async (): Promise<number[]> => {
    const image = await imageOf(ui)
    const dots = pixelsOf(Uint8Array.from(atob(image?.png ?? ''), one => one.charCodeAt(0)))
    expect(dots.flat()).toContain(CLAY)
    return [(dots[0]?.length ?? 0) / (image?.columns ?? 0), dots.length / (image?.rows ?? 0)]
  }
  expect(await perCharacter()).toEqual([17, 35])
  let turns = 0
  for (const [next, expected] of [[{ width: 10, height: 21 }, [10, 21]], [undefined, [4 * SHARP, 8 * SHARP]], [{ width: 0, height: 0 }, [4 * SHARP, 8 * SHARP]]] as const) {
    cell = next
    // Something else to do has him drawn again, as Claude Code does by itself once this changes.
    await $.turn.start({ text: 'hi', turnId: `t${(turns += 1)}` })
    await wait(ui, seen, 20)
    expect(await perCharacter()).toEqual([...expected])
  }
  await ui.unmount()
})

for (const [name, variables, more] of [
  ['there are no colors', { ...GHOSTTY, NO_COLOR: '1' }, {}],
  ['Claude Code is older', GHOSTTY, { base: '2.1.340' }],
  ['somebody picked those', GHOSTTY, { style: 'blocks' }],
  ['nobody picked anything and none is taken', { TERM: 'xterm-256color' }, { style: 'auto', deny: 'the Image draws its alt there' }],
  ['every picture is turned down', GHOSTTY, { deny: 'the Image draws its alt there' }],
] as const)
  test(`he is made of characters if ${name}`, async ($, on) => {
    const seen = engine(on, variables, more)
    const ui = await $.ui.mount(beside())
    await $.turn.start({ text: 'hi', turnId: 't1' })
    await wait(ui, seen, 200)
    expect(await imageOf(ui)).toBe(undefined)
    const text = await textOf(ui)
    // Most of him is blocks. His eyes are signs of their own while he blinks.
    expect([text.trim().length > 0, [...text].filter(one => !BLOCKS.includes(one)).length <= 4]).toEqual([true, true])
    await ui.unmount()
  })

for (const style of ['pixels', 'quarters'])
  test(`he acts a working word out once in a response, and his hooks hear that he has begun: ${style}`, async ($, on) => {
    const seen = engine(on, GHOSTTY, { style })
    const told: (number | undefined)[] = []
    on('state.set', { key: 'crew' }, (_, e, next) => {
      told.push((e.value as { silly?: number } | null)?.silly)
      return next(e)
    })
    const ui = await $.ui.mount(beside())
    await $.turn.start({ text: 'hi', turnId: 't1' })
    await (await $.ui.mount({ plugin: 'busy-clawd', component: 'Spinner', requestId: 's1', props: { word: 'Baking', message: null, suffix: '…', mode: 'thinking' }, surface: 'terminal' } as never)).unmount()
    await wait(ui, seen, 10)
    expect(told.at(-1)).toBe(goesWith('Baking'))
    await wait(ui, seen, 90)
    expect(told.at(-1)).toBe(undefined)
    await ui.unmount()
  })

test('a right-click on the picture opens his wardrobe, once', async ($, on) => {
  const seen = engine(on, GHOSTTY)
  const ui = await $.ui.mount(beside())
  await wait(ui, seen, 40)
  await ui.pointer({ type: 'down', x: 19, y: 7, button: 'right' })
  await wait(ui, seen, 20)
  expect(seen.opened).toBe(1)
  await ui.unmount()
})

test('with nothing picked he is a picture where one is taken, and then he is who he is in the app', async ($, on) => {
  // What he wears in the app, which a terminal made of characters knows nothing of.
  const seen = engine(on, GHOSTTY, { style: 'auto', outfit: { him: { clothes: 'builder' }, minis: [{}, {}, {}, {}, {}] } })
  const ui = await $.ui.mount(beside())
  // However he turns up, he is there by then.
  await wait(ui, seen, 90)
  const image = await imageOf(ui)
  expect([image !== undefined, await textOf(ui)]).toEqual([true, ''])
  const colors = new Set(pixelsOf(Uint8Array.from(atob(image?.png ?? ''), one => one.charCodeAt(0))).flat())
  // Himself and his eyes, and then whatever he has on.
  expect([colors.has(CLAY), colors.size > 4]).toEqual([true, true])
  await ui.unmount()
})

test('he is a picture wherever one is taken, whatever the terminal is called', async ($, on) => {
  const seen = engine(on, { TERM: 'xterm-256color' })
  const ui = await $.ui.mount(beside())
  await wait(ui, seen, 20)
  expect([(await imageOf(ui)) !== undefined, await textOf(ui)]).toEqual([true, ''])
  await ui.unmount()
})

test('he is there in characters until it is known, and goes by the terminal he is looked at in from then on', async ($, on) => {
  const seen = engine(on, { TERM: 'xterm-256color' }, { deny: 'nobody is looking' })
  const ui = await $.ui.mount(beside())
  const isPicture = async (): Promise<boolean> => (await imageOf(ui)) !== undefined
  for (let i = 0; i < 10; i++) {
    await wait(ui, seen, 5)
    expect([i, await isPicture(), (await textOf(ui)).length > 0]).toEqual([i, false, true])
  }
  delete seen.deny
  await wait(ui, seen, 60)
  expect([await isPicture(), await textOf(ui)]).toEqual([true, ''])
  seen.deny = 'another terminal'
  await $.turn.start({ text: 'hi', turnId: 't1' })
  await wait(ui, seen, 100)
  expect([await isPicture(), (await textOf(ui)).trim().length > 0]).toEqual([false, true])
  await ui.unmount()
})

test('small, all five fit in what a terminal gives him, and in a narrow one as many as there is room for', () => {
  expect([wideIn(37, 1), wideIn(24, 0), wideIn(37, 5)]).toEqual([{ columns: 36, room: 5 }, { columns: 24, room: 2 }, undefined])
  const fit = { columns: 36, room: 5, scale: 0.5 }
  const [[x, y] = [0, 0]] = fitted([[200, 30, 2, 2, CLAY]], fit)
  expect(unfitted(x, y, fit)).toEqual({ x: 200, y: 30 })
})

for (const [kept, many] of [[{}, 5], [{ crowd: 'one' }, 1], [{ company: 1 }, 1]] as const)
  test(`of five agents ${many} can be seen with ${JSON.stringify(kept)}, and he is full size again once they are done`, async ($, on) => {
    const seen = engine(on, GHOSTTY, kept)
    const ui = await $.ui.mount(beside())
    await $.turn.start({ text: 'hi', turnId: 't1' })
    await wait(ui, seen, 60)
    const ids = ['a', 'b', 'c', 'd', 'e']
    for (const id of ids) await $.turn.start({ text: '', turnId: id, agentId: id })
    await wait(ui, seen, 100)
    /** How wide each patch of his color is in the row of pixels where the most of them are: everyone's body is one. */
    const bodies = async (): Promise<number> => {
      const dots = pixelsOf(Uint8Array.from(atob((await imageOf(ui))?.png ?? ''), one => one.charCodeAt(0)))
      return Math.max(...dots.map(row => row.map(dot => (dot === CLAY ? 'x' : ' ')).join('').split(/ {12,}/).filter(one => one.trim().length >= 16).length))
    }
    const image = await imageOf(ui)
    expect([many, (await bodies()) >= many, (image?.columns ?? 0) > 30]).toEqual([many, true, true])
    expect(image?.rows).toBe(many === 5 ? 3 : image?.rows)
    for (const id of ids) await $.turn.complete({ turnId: id, agentId: id, reason: 'answer', answer: 'done', durationMs: 1, isAborted: false })
    await wait(ui, seen, 200)
    expect((await imageOf(ui))?.rows).toBe(6)
    await ui.unmount()
  })
