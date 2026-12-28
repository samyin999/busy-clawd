import type { Part } from './pixels'

// His rectangles as a small PNG, for a terminal that shows pictures. There is nothing here to make one with, so it is written
// out by hand. He is flat colors and straight edges, so all it takes to make that small is to count how often a byte repeats.

/** How many pixels of the picture each of his is, across and down, where it isn't known how many the terminal has for them: enough to keep his edges fairly sharp once it scales the picture. */
export const SHARP = 4
export type Sharpness = readonly [across: number, down: number]
/** Which part of his drawing is in the picture, in his pixels. */
export type Crop = { x: number; y: number; w: number; h: number }

const CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1

  return c
})
const big = (n: number): number[] => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]
const chunk = (name: string, data: readonly number[]): number[] => {
  const body = [...name].map(one => one.charCodeAt(0)).concat(data)
  const crc = body.reduce((c, byte) => (CRC[(c ^ byte) & 255] ?? 0) ^ (c >>> 8), 0xffffffff)

  return [...big(data.length), ...body, ...big((crc ^ 0xffffffff) >>> 0)]
}

/** A repeat is this long at most, and at least 3. For each code from 257 on: the shortest it stands for, and how many bits say how much longer. */
const LONGEST = 258
const LENGTHS: readonly (readonly [from: number, extra: number])[] = [
  ...Array.from({ length: 8 }, (_, i) => [3 + i, 0] as const),
  ...[1, 2, 3, 4, 5].flatMap(extra => Array.from({ length: 4 }, (_, i) => [3 + ((4 + i) << extra), extra] as const)),
]
/** Packs bytes the way a PNG wants them (zlib, with its fixed codes), where the only thing looked for is a byte that repeats. */
export const packed = (raw: Uint8Array): number[] => {
  const out = [0x78, 0x01]
  let bits = 0
  let held = 0
  const write = (value: number, count: number): void => {
    bits |= value << held
    held += count
    for (; held >= 8; held -= 8, bits >>>= 8) out.push(bits & 255)
  }
  /** Codes go in from their highest bit on, and everything else from its lowest. */
  const code = (value: number, count: number): void => {
    for (let i = count - 1; i >= 0; i--) write((value >> i) & 1, 1)
  }
  const symbol = (n: number): void => (n < 144 ? code(0x30 + n, 8) : n < 256 ? code(0x190 + n - 144, 9) : n < 280 ? code(n - 256, 7) : code(0xc0 + n - 280, 8))
  write(0b011, 3)
  let [a, b] = [1, 0]
  for (let i = 0; i < raw.length; ) {
    const byte = raw[i] ?? 0
    let end = i + 1
    while (end < raw.length && raw[end] === byte) end++
    for (let k = i; k < end; k++) {
      a = (a + byte) % 65521
      b = (b + a) % 65521
    }
    symbol(byte)
    let left = end - i - 1
    while (left >= 3) {
      const long = Math.min(left, LONGEST)
      const at = long === LONGEST ? LENGTHS.length : LENGTHS.findLastIndex(([from]) => from <= long)
      const [from, extra] = LENGTHS[at] ?? [LONGEST, 0]
      symbol(257 + at)
      write(long - from, extra)
      // One byte back.
      code(0, 5)
      left -= long
    }
    for (; left > 0; left--) symbol(byte)
    i = end
  }
  symbol(256)
  if (held > 0) out.push(bits & 255)

  return [...out, ...big(((b << 16) | a) >>> 0)]
}

/**
 * His rectangles, the last in front, as a whole PNG. Whatever he doesn't cover is see-through. Every edge goes to the nearest
 * pixel of the picture, so that those that touch still do, even if his pixels aren't a whole number of those.
 */
export const pngOf = (parts: readonly Part[], { x: left, y: top, w, h }: Crop, [wide, high]: Sharpness = [SHARP, SHARP]): Uint8Array => {
  const [width, height] = [Math.round(w * wide), Math.round(h * high)]
  const dots = new Uint8Array(width * height)
  // The first is nothing at all. There is room for 255 more, which is far more than he ever has on.
  const colors = ['#000000']
  const clip = (n: number, most: number): number => Math.max(0, Math.min(most, Math.round(n)))
  for (const [x, y, across, down, color] of parts) {
    let at = colors.indexOf(color, 1)
    if (at === -1) at = colors.length < 256 ? colors.push(color) - 1 : 255
    const [from, to] = [clip((x - left) * wide, width), clip((x + across - left) * wide, width)]
    if (from < to) for (let row = clip((y - top) * high, height), end = clip((y + down - top) * high, height); row < end; row++) dots.fill(at, row * width + from, row * width + to)
  }
  // Each row only says what is different from the one above it, and so most of them are nothing but zeros.
  const raw = new Uint8Array((width + 1) * height)
  for (let row = 0; row < height; row++) {
    const at = row * (width + 1)
    raw[at] = 2
    for (let i = 0; i < width; i++) raw[at + 1 + i] = (dots[row * width + i] ?? 0) - (row === 0 ? 0 : (dots[(row - 1) * width + i] ?? 0))
  }

  return Uint8Array.from([
    ...[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    ...chunk('IHDR', [...big(width), ...big(height), 8, 3, 0, 0, 0]),
    ...chunk('PLTE', colors.flatMap(color => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)))),
    ...chunk('tRNS', [0]),
    ...chunk('IDAT', packed(raw)),
    ...chunk('IEND', []),
  ])
}
