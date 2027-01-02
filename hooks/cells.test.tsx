import { expect } from 'claude-code/testing'

import type { Look } from '../types'
import { ARRIVALS } from './arrivals'
import { CAPS } from './caps'
import { ACROSS, BLOCKS, cells, columnsFor, ROWS, signed, styleFor, STYLES } from './cells'
import type { Run, Style } from './cells'
import { CREWS } from './crews'
import { IDLES } from './idles'
import { test } from './patient'
import { CLAY, drawnBy, GOLD, GRAY, INK, LINE, paint, PAPER, RED } from './pixels'
import { COMPUTERS, frame, HELPER_WIDTH, HOPPER, WIDTH } from './scenes'
import type { Helper, Part, Scene } from './scenes'
import { SILLIES } from './thoughts'
import { WARDROBE } from './wardrobe'

// How he comes out as characters, in a terminal.

const WORK = ['command', 'reply', 'code', 'read', 'web', 'team', 'stuck'] as const
const SCENES: Scene[] = ['idle', 'ponder', 'think', 'pause', 'done', 'sleep', 'spent', 'compact', ...WORK]

/** Draws as he is drawn in a terminal, and puts it back for whoever is next. */
const coarsely = <T,>(draw: () => T, style: Style = 'blocks'): T => {
  Object.assign(paint, { isCoarse: true, isCoarsest: style === 'quarters' })
  try {
    return draw()
  } finally {
    Object.assign(paint, { isCoarse: false, isCoarsest: false })
  }
}
/** What some terminals leave out though they draw the rest: six that Unicode has apart from the others. */
const SCARCE = [0x1cea0, 0x1cea3, 0x1cea8, 0x1ceab, 0x1fbe6, 0x1fbe7].map(code => String.fromCodePoint(code))
/** The color of every dot, read back from the characters: 2 to a column and 4 to a row. */
const dotsOf = (rows: readonly Run[][]): (string | undefined)[][] =>
  rows.flatMap(runs =>
    [0, 1, 2, 3].map(j =>
      runs.flatMap(({ text, color, backgroundColor }) =>
        [...text].flatMap(one => [0, 1].map(i => ((BLOCKS.indexOf(one) >> (j * 2 + i)) & 1 ? color : backgroundColor))),
      ),
    ),
  )
/** One character, from what is in it. */
const only = (...parts: Part[]): Run | undefined => cells(parts, 0, 'blocks')[0]?.[0]

test('there is one character for each way to fill eight dots', () => {
  expect(new Set(BLOCKS).size).toBe(256)
  expect(BLOCKS.every(one => [...one].length === 1)).toBe(true)
  // Unicode names them by their dots, counted along the rows: the first and last of the new ones, and some of the old.
  expect([BLOCKS[0b100], BLOCKS[0b11111110]].map(one => one?.codePointAt(0))).toEqual([0x1cd00, 0x1cde5])
  expect([0, 0x0f, 0xf0, 0x55, 0xaa, 0xa5, 0xff].map(mask => BLOCKS[mask]).join('')).toBe(' ▀▄▌▐▚█')
})

test('every frame of every scene fills its characters, in every style, and is little enough to draw', () => {
  const known = { blocks: new Set([...BLOCKS.filter(one => !SCARCE.includes(one)), ...'zZ│─╭╮']), quarters: new Set(' ▀▄▌▐▚▞▘▝▖▗▛▜▙▟█━▂╸╺^zZ│─╭╮') }
  const helpers: Helper[] = [{ id: 0, age: 30, place: 0 }]
  const wrong: unknown[] = []
  coarsely(() => {
    for (const scene of SCENES) {
      for (let t = 0; t < 240; t += 5) {
        const room = t % 2
        const parts = frame(scene, t, t % COMPUTERS, undefined, { helpers: room > 0 ? helpers : [], room })
        for (const style of STYLES) {
          const rows = cells(parts, room, style)
          const texts = rows.map(runs => runs.map(({ text }) => text).join(''))
          const isWhole = texts.length === ROWS && texts.every(text => [...text].length === columnsFor(room) && [...text].every(one => known[style].has(one)))
          if (!isWhole || JSON.stringify(rows).length > 20_000) wrong.push([scene, t, style])
        }
      }
    }
  })
  expect(wrong).toEqual([])
})

test('he looks the same with a mini beside him as without', () => {
  coarsely(() => {
    for (const style of STYLES) {
      for (const scene of ['idle', 'command', 'code', 'read'] as const) {
        const alone = dotsOf(cells(frame(scene, 40, 2), 0, style))
        const beside = dotsOf(cells(frame(scene, 40, 2, undefined, { helpers: [{ id: 0, age: 30, place: 0 }], room: 1 }), 1, style))
        expect(beside.map(row => row.slice(-2 * (WIDTH / ACROSS)))).toEqual(alone)
      }
    }
  })
})

/** Which columns his face is in, and his eyes: whatever isn't his own color in there. */
const faceOf = (rows: readonly Run[][]): { face: number[]; eyes: number[] } => {
  const dots = dotsOf(rows)
  const face = dots.map(row => row.flatMap((color, i) => (color === CLAY ? [i] : []))).reduce((most, row) => (row.length > most.length ? row : most), [])
  const eyes = new Set<number>()
  dots.forEach(row => {
    const [from = 0, to = 0] = [row.indexOf(CLAY), row.lastIndexOf(CLAY)]
    row.forEach((color, i) => i > from && i < to && color !== CLAY && eyes.add(i))
  })

  return { face, eyes: [...eyes].sort((a, b) => a - b) }
}

test('both his eyes stay in his face wherever he looks', () => {
  coarsely(() => {
    for (const glance of [-3, -2, -1, 0, 1, 2, 3]) {
      const parts: Part[] = [
        [24, 28, 24, 16, CLAY],
        [28 + glance, 32, 2, 4, INK],
        [42 + glance, 32, 2, 4, INK],
      ]
      const { face, eyes } = faceOf(cells(parts, 0, 'blocks'))
      const [left = 0, right = 0] = [face[0], face.at(-1)]
      expect([glance, eyes.length]).toEqual([glance, 2])
      expect([glance, eyes.every(x => x > left && x < right)]).toEqual([glance, true])
    }
  })
})

test('nothing behind him shows through where his eyes are, wherever he looks and at any computer', () => {
  const wrong: unknown[] = []
  let looks = 0
  coarsely(() => {
    for (const scene of SCENES) {
      for (let computer = 0; computer < COMPUTERS; computer++) {
        for (let t = 0; t < 120; t += 3) {
          const dots = dotsOf(cells(frame(scene, t, computer), 0, 'blocks'))
          dots.forEach((row, y) =>
            row.forEach((dot, x) => {
              // The inside of his face, right above an eye.
              if (dots[y + 1]?.[x] !== INK || row[x - 1] !== CLAY || row[x + 1] !== CLAY) return
              looks += 1
              if (dot === undefined) wrong.push([scene, computer, t, x, y])
            }),
          )
        }
      }
    }
  })
  expect([looks > 2000, wrong.slice(0, 5)]).toEqual([true, []])
})

test('an eye that is shut can still be seen', () => {
  coarsely(() => {
    for (const style of ['blocks', 'quarters'] as const) {
      for (let y = 28; y < 40; y++) expect([style, y, faceOf(cells([[24, 24, 24, 20, CLAY], [28, y, 4, 1, INK]], 0, style)).eyes.length]).toEqual([style, y, 2])
    }
  })
})

test('in quarters his eyes are thin lines while they are shut, and arches as he smiles, both the same and well inside his face wherever that is', () => {
  /** Which signs there are, and how many characters of him there are to the left and to the right of each. */
  const signsIn = (...eyes: Part[]): readonly (readonly [string, number, number])[] =>
    cells([[24, 24, 24, 20, CLAY], ...eyes], 0, 'quarters').flatMap(row => {
      const all = row.flatMap(({ text, color, backgroundColor }) => [...text].map(one => ({ one, isHim: color === CLAY || backgroundColor === CLAY })))
      return all.flatMap(({ one }, i) => (/[━▂^]/.test(one) ? [[one, all.slice(0, i).filter(({ isHim }) => isHim).length, all.slice(i + 1).filter(({ isHim }) => isHim).length] as const] : []))
    })
  for (let x = 26; x <= 33; x++) {
    for (let y = 28; y < 36; y++) {
      const shut = signsIn([x, y + 2, 4, 1, INK], [x + 12, y + 2, 4, 1, INK])
      const smile = signsIn(...[x, x + 12].flatMap((eye): Part[] => [[eye - 2, y + 2, 2, 2, INK], [eye, y, 2, 2, INK], [eye + 2, y + 2, 2, 2, INK]]))
      for (const [signs, all] of [[shut, '━▂'], [smile, '^']] as const) {
        expect([x, y, signs.length, signs[0]?.[0] === signs[1]?.[0], all.includes(signs[0]?.[0] ?? '?')]).toEqual([x, y, 2, true, true])
        expect([x, y, signs.every(([, left, right]) => left > 0 && right > 0)]).toEqual([x, y, true])
      }
    }
  }
})

test('a letter has a character for itself, and is only there while nothing is in front of any of it', () => {
  const textOf = (...parts: Part[]): string => cells(parts, 0, 'quarters').map(row => row.map(({ text }) => text).join('')).join('').replaceAll(' ', '')
  const z: Part = [50, 10, 4, 8, signed(LINE, 'z')]
  expect(textOf(z)).toBe('z')
  expect(textOf(z, [52, 8, 2, 4, CLAY])).not.toContain('z')
  // On something it has the color of that behind it.
  expect(cells([[40, 0, 24, 24, PAPER], z], 0, 'quarters').flat().find(({ text }) => text === 'z')).toEqual({ text: 'z', color: LINE, backgroundColor: PAPER })
})

test('lines of writing stay apart in every style, wherever the page has scrolled to', () => {
  for (const style of STYLES) {
    for (let y = 0; y < 8; y++) {
      const lines = Array.from({ length: 5 }, (_, i): Part => [8, 10 + y + i * 4, 24, 2, LINE])
      const column = dotsOf(cells([[4, 8, 32, 32, PAPER], ...lines], 0, style)).map(row => row[8])
      // From one line to the next there is always some page.
      const changes = column.filter((color, i) => color === LINE && column[i + 1] !== LINE).length
      expect([style, y, changes >= 2]).toEqual([style, y, true])
      expect([style, y, column.every(color => color === LINE)]).toEqual([style, y, false])
    }
  }
})

test('a screen has its frame on every side, wherever it stands', () => {
  const BLACK = '#0c0c0c'
  for (const style of ['blocks', 'quarters'] as const) {
    for (const x of [0, 1, 2, 3, 57, 58, 59, 60]) {
      for (let y = 0; y <= 8; y++) {
        const dots = dotsOf(cells([[x, y, 36, 30, GRAY], [x + 2, y + 2, 32, 26, BLACK]], 0, style))
        const rows = dots.flatMap((row, i) => (row.includes(BLACK) ? [i] : []))
        const [top = 0, bottom = 0] = [rows[0], rows.at(-1)]
        const middle = dots[Math.floor((top + bottom) / 2)] ?? []
        const [left, right] = [middle.indexOf(BLACK), middle.lastIndexOf(BLACK)]
        const around = [middle[left - 1], middle[right + 1], dots[top - 1]?.[left + 4], dots[bottom + 1]?.[left + 4]]
        expect([style, x, y, around]).toEqual([style, x, y, [GRAY, GRAY, GRAY, GRAY]])
      }
    }
  }
})

test('something on his head keeps its color, and something over it is not painted in his', () => {
  const head: Part = [0, 4, 4, 4, CLAY]
  // A leaf that has landed, and one still on its way down.
  expect(only([0, 2, 4, 2, GOLD], head)).toEqual({ text: BLOCKS[0b11111100], color: GOLD })
  expect(only([0, 0, 2, 2, GOLD], head)).toEqual({ text: '▄', color: CLAY })
  expect(only([0, 0, 2, 2, GOLD])).toEqual({ text: '▘', color: GOLD })
})

test('a character with nothing behind it keeps the two colors that say the most', () => {
  expect(only([0, 0, 4, 8, PAPER])).toEqual({ text: ' ', backgroundColor: PAPER })
  expect(only([0, 0, 4, 8, PAPER], [0, 2, 4, 2, GRAY])).toEqual({ text: BLOCKS[0b1100], color: GRAY, backgroundColor: PAPER })
  // His own color is worth more than another shade of gray.
  const both = only([0, 0, 4, 8, PAPER], [0, 0, 4, 2, '#e0ddd6'], [0, 6, 4, 2, CLAY])
  expect([both?.color, both?.backgroundColor]).toEqual([CLAY, PAPER])
})

test('all he does to pass the time can be seen, in every style', () => {
  const wrong: unknown[] = []
  coarsely(() => {
    IDLES.forEach(({ name, lasts }, which) => {
      for (const style of STYLES) {
        const looks = new Set<string>()
        for (let t = 0; t < lasts; t += 4) looks.add(JSON.stringify(cells(frame('idle', 0, 0, undefined, undefined, 0, { which, t }), 0, style)))
        if (looks.size < 2) wrong.push([name, style, looks.size])
      }
    })
  })
  expect(wrong).toEqual([])
})

test('a dot in a corner is still there without the characters that are only that, but a corner of something larger is not blown up', () => {
  for (const [x, y, instead] of [[0, 0, '▘'], [2, 0, '▝'], [0, 6, '▖'], [2, 6, '▗']] as const) {
    expect([x, y, only([x, y, 2, 2, GOLD])]).toEqual([x, y, { text: instead, color: GOLD }])
    // On something else it is that one dot and no more, with its two colors the other way round.
    const dots = dotsOf([[only([0, 0, 4, 8, PAPER], [x, y, 2, 2, GOLD]) ?? { text: '' }]]).flat()
    expect([x, y, dots.filter(dot => dot === GOLD).length, dots.filter(dot => dot === PAPER).length]).toEqual([x, y, 1, 7])
  }
  // Two characters each with half of something two dots wide: both are there, and of something wide neither end sticks out.
  const short = dotsOf(cells([[2, 6, 4, 2, GOLD]], 0, 'blocks')).flat().filter(dot => dot === GOLD)
  expect(short.length > 0).toBe(true)
  const wide = dotsOf(cells([[2, 6, 12, 4, GOLD]], 0, 'blocks'))
  expect(wide[2]?.includes(GOLD)).toBe(false)
})

test('he is made of blocks only where they are sure to be there, and of whatever was picked anywhere', () => {
  const xterm = 'xterm-256color'
  const sure = [{ term: 'xterm-ghostty' }, { term: xterm, program: 'ghostty' }, { term: xterm, vte: '7800' }, { term: xterm, vte: '8203' }]
  const unsure = [
    {},
    { term: xterm },
    { term: xterm, program: 'vscode' },
    { term: xterm, program: 'Apple_Terminal' },
    { term: xterm, program: 'iTerm.app' },
    { term: xterm, program: 'WezTerm' },
    { term: xterm, vte: '7600' },
    // These draw them since kitty 0.40 and foot 1.20, but neither says which it is, and a lot of Linux still has an older one.
    { term: 'xterm-kitty' },
    { term: 'foot' },
    { term: 'foot-extra' },
    // Started from GNOME's, which leaves its number behind.
    { term: xterm, program: 'vscode', vte: '8203' },
    { term: 'alacritty', vte: '8203' },
    { term: 'tmux-256color', program: 'tmux' },
  ]
  expect(sure.map(terminal => styleFor('auto', terminal))).toEqual(sure.map(() => 'blocks'))
  expect(unsure.map(terminal => styleFor('auto', terminal))).toEqual(unsure.map(() => 'quarters'))
  for (const terminal of [...sure, ...unsure]) expect(STYLES.map(style => styleFor(style, terminal))).toEqual([...STYLES])
  expect([undefined, '', 'dots', 3].map(name => styleFor(name, { term: xterm }))).toEqual(['quarters', 'quarters', 'quarters', 'quarters'])
})

const LOOKS: Look[] = Object.keys(CAPS).map(hat => ({ hat }))

test('whatever there is for a terminal can be seen on him, in every style', () => {
  const wrong: unknown[] = []
  for (const style of STYLES) {
    const seen = (look?: Look): string => JSON.stringify(cells(coarsely(() => frame('idle', 0, 0, undefined, undefined, 0, undefined, false, look && { outfit: look }), style), 0, style))
    const bare = seen()
    for (const look of LOOKS) if (seen(look) === bare) wrong.push([style, look])
  }
  expect(wrong).toEqual([])
})

/** Where he has an eye with nothing over it that can't be seen once he is in characters. */
const hiddenEyes = (parts: readonly Part[], style: Style): number[] => {
  const dots = dotsOf(cells(parts, 0, style))

  return parts.flatMap(([x, y, w, h, color], i) => {
    // The dots of a thought are the same, but over his head.
    if (color !== INK || w !== 2 || h !== 4 || y < 24 || parts.slice(i + 1).some(([left, top, wide, high]) => left < x + w && x < left + wide && top < y + h && y < top + high)) return []
    // Dark, or open to the dark behind him, somewhere right where it is. One that looks up may be a dot lower, to be all on his face.
    const isAt = (a: number, b: number, ...ways: unknown[]): boolean => ways.includes(dots[Math.floor(y / 2) + b]?.[Math.floor(x / 2) + a])
    const isThere = [0, 1].some(a => isAt(a, 0, INK, undefined) || isAt(a, 1, INK, undefined) || isAt(a, 2, INK))

    return isThere ? [] : [x]
  })
}

test('nothing he has on hides an eye that would show in the app', () => {
  const wrong: unknown[] = []
  for (const style of ['blocks', 'quarters'] as const) {
    for (const look of LOOKS) {
      const parts = coarsely(() => frame('idle', 0, 0, undefined, undefined, 0, undefined, false, { outfit: look }), style)
      hiddenEyes(parts, style).forEach(x => wrong.push([style, look, x]))
    }
  }
  expect(wrong).toEqual([])
})

/** A mini beside him, dressed or not, in its own characters. */
const miniIn = (style: Style, look?: Look, age = 30, more: Partial<Helper> = {}): Run[][] =>
  cells(coarsely(() => frame('idle', 0, 0, undefined, { helpers: [{ id: 0, age, place: 0, ...(look && { wears: look }), ...more }], room: 1 }), style), 1, style)

test('nothing from his wardrobe in the app is drawn in a terminal, on him or on a mini', () => {
  const bare = (style: Style): string => JSON.stringify([cells(coarsely(() => frame('idle', 0, 0), style), 0, style), miniIn(style, {})])
  const wrong: unknown[] = []
  const others = (['hat', 'clothes', 'accessory'] as const).flatMap(slot => Object.keys(WARDROBE[slot]).filter(id => slot !== 'hat' || !Object.hasOwn(CAPS, id)).map((id): Look => ({ [slot]: id })))
  for (const style of STYLES) {
    const none = bare(style)
    for (const look of [...others, ...Object.values(CREWS).map(({ him: { hat, ...rest } }) => rest)]) {
      const him = cells(coarsely(() => frame('idle', 0, 0, undefined, undefined, 0, undefined, false, { outfit: look }), style), 0, style)
      if (JSON.stringify([him, miniIn(style, look)]) !== none) wrong.push([style, look])
    }
  }
  expect(wrong).toEqual([])
})

test('a mini shows its hat, and always both its eyes', () => {
  const wrong: unknown[] = []
  for (const style of ['blocks', 'quarters'] as const) {
    const bare = JSON.stringify(miniIn(style, {}))
    for (const look of LOOKS) {
      const rows = miniIn(style, look)
      if (JSON.stringify(rows) === bare) wrong.push([style, look, 'is not to be seen'])
      const face = dotsOf(rows).slice(4 * 4 + 3, 5 * 4 + 2).map(row => row.slice(2, 8))
      const eyes = [1, 4].map(x => face.some(row => row[x] === undefined || row[x] === INK))
      if (eyes.includes(false)) wrong.push([style, look, eyes])
    }
  }
  expect(wrong).toEqual([])
})

test('a mini whose work failed has a red laptop, and one that was stopped does not', () => {
  for (const style of ['blocks', 'quarters'] as const) {
    const has = (cut: 'failed' | 'stopped'): boolean => dotsOf(miniIn(style, undefined, 30, { leaving: 6, cut })).flat().includes(RED)
    expect([style, has('failed'), has('stopped')]).toEqual([style, true, false])
  }
})

test('every way he turns up can be seen in every style, and ends with him just standing there', () => {
  const wrong: unknown[] = []
  for (const style of STYLES) {
    const outfits = [undefined, ...LOOKS]
    for (const outfit of outfits) {
      const draw = (arriving?: { which: number; t: number }): string =>
        JSON.stringify(cells(coarsely(() => frame('idle', 0, 0, undefined, undefined, 0, undefined, false, { ...(outfit && { outfit }), arriving }), style), 0, style))
      const standing = draw()
      ARRIVALS.forEach(({ name, lasts }, which) => {
        const looks = new Set(Array.from({ length: lasts }, (_, t) => draw({ which, t })))
        if (looks.size < 6) wrong.push([style, name, looks.size])
        if (draw({ which, t: lasts }) !== standing) wrong.push([style, name, 'does not end standing'])
      })
    }
  }
  expect(wrong).toEqual([])
})

test('every silly thing he does as he thinks can be seen in every style, begins and ends with his plain thought, and leaves him his eyes', () => {
  const wrong: unknown[] = []
  for (const style of STYLES) {
    for (const outfit of [undefined, ...LOOKS]) {
      const partsOf = (which: number, t: number): Part[] =>
        coarsely(() => frame('think', 40, 0, { act: 'code', t: 20 }, undefined, 0, undefined, false, { ...(outfit && { outfit }), silly: { which, t, into: 1 } }), style)
      const draw = (which: number, t: number): Run[][] => cells(partsOf(which, t), 0, style)
      // The dots over his head come and go, and a bonk puts another in its place.
      const himself = (rows: Run[][]): string => JSON.stringify(dotsOf(rows).slice(12))
      SILLIES.forEach(({ name, lasts }, which) => {
        const looks = Array.from({ length: Math.floor(lasts) }, (_, t) => JSON.stringify(draw(which, t)))
        if (new Set(looks).size < 6) wrong.push([style, name, new Set(looks).size])
        if (himself(draw(which, 0)) !== himself(draw(which, lasts))) wrong.push([style, name, 'does not end as it began'])
        looks.forEach((_, t) => hiddenEyes(partsOf(which, t), style).forEach(x => wrong.push([style, name, t, x])))
      })
    }
  }
  expect(wrong).toEqual([])
})

test('the agents of an agent are left out, as nothing of them could be made out, but they have their bars', () => {
  const tiny = [0, 1].map(seat => ({ id: 8 + seat, of: 0, age: 30, seat }))
  const draw = (more: { tiny?: typeof tiny } = {}): Part[] => coarsely(() => frame('team', 60, 0, undefined, { helpers: [{ id: 0, age: 30, place: 0 }], room: 1, ...more }))
  // What stands on the laptop of his mini is in the space of that, to the left of him.
  const beside = (parts: readonly Part[]): Part[] => parts.filter(([x]) => x < HELPER_WIDTH)
  expect(beside(draw({ tiny }))).toEqual(beside(draw()))
  expect(draw({ tiny }).length > draw().length).toBe(true)
})

test('he is up against the right-hand side, where nothing of him is cut off, with and without a mini', () => {
  for (const room of [0, 1]) {
    const dots = dotsOf(cells([[room * HELPER_WIDTH + WIDTH - 2, 0, 2, 2, GOLD]], room, 'quarters'))
    expect([room, dots[0]?.at(-1)]).toEqual([room, GOLD])
  }
})

test('the fur of his Santa hat is to be seen on a white background too', () => {
  Object.assign(paint, { isCoarse: true })
  const colors = drawnBy(() => CAPS.santa?.draw(0, 24)).map(([, , , , color]) => color)
  Object.assign(paint, { isCoarse: false })
  const greens = colors.map(color => parseInt(color.slice(3, 5), 16))
  // Light still, but not as light as paper, in 256 colors either.
  expect(greens.some(green => green > 200)).toBe(true)
  expect(greens.every(green => Math.round((green / 255) * 5) < 5)).toBe(true)
})

for (const style of STYLES)
  test(`${style}: the screen beside the giant keyboard keeps all of its frame while one thing on it gives way to another, and every line its colors`, () => {
    const at = (act: 'command' | 'reply', t: number, by: number, down = 0): (string | undefined)[][] =>
      dotsOf(cells(coarsely(() => frame(act, t, HOPPER, { act, t }, undefined, down, undefined, false, { cover: { from: { act: act === 'reply' ? 'command' : 'reply', t: 30 }, by } }), style), 0, style))
    // Two of his pixels to a dot: from 44 to 82 across, with 12 to the left of him, and from 4 on down.
    const [left, right, top] = [28, 46, 2]
    for (const act of ['command', 'reply'] as const)
      for (let by = 0; by <= 1; by += 0.05) {
        const dots = at(act, 20, by)
        const edge = [...dots.slice(top, top + 2).flatMap(row => row.slice(left, right + 1)), ...dots.slice(top, 20).flatMap(row => [row[left], row[right]])]
        expect([act, by, new Set(edge)]).toEqual([act, by, new Set([GRAY])])
      }
    // On its way up or down it is in one piece as well: the same, only lower, by whole characters.
    const whole = at('command', 20, 1)
    for (let down = 0; down <= 40; down += 1) {
      const gone = Math.round(down / 8) * 4
      expect([down, at('command', 20, 1, down).slice(gone)]).toEqual([down, whole.slice(0, whole.length - gone)])
    }
    // What is being typed is there, and no line of writing takes the color of another.
    const inks = (dots: (string | undefined)[][]): number[] => [PAPER, LINE, CLAY].map(ink => dots.slice(4, 18).flatMap(row => row.slice(left + 1, right)).filter(dot => dot === ink).length)
    expect(inks(at('command', 30, 1))[0]).toBeGreaterThan(inks(at('command', 4, 1))[0] ?? 0)
    const written = inks(at('reply', 8, 1))
    expect(written.slice(1).every(many => many >= 8)).toBe(true)
  })
