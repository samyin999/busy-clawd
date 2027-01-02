import type { On } from 'claude-code'
import { expect, mock } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'

import type { Doing } from '../types'
import { AT_FIRST, hear, wantsWord } from './mind'
import type { Mind } from './mind'
import type { News } from './news'
import { test } from './patient'
import { paint } from './pixels'
import './puppet'
import { computerAt, frame } from './scenes'
import { SILLIES } from './thoughts'
import { WORDBOOK } from './wordbook'
import { goesWith, sillyAt, wordsFor } from './words'

// What he does for Claude Code's working words.

const inText = <T,>(draw: () => T): T => {
  Object.assign(paint, { isCoarse: true, isCoarsest: true })
  try {
    return draw()
  } finally {
    Object.assign(paint, { isCoarse: false, isCoarsest: false })
  }
}

test('each word has something of its own, in the app and in a terminal, however it is written', () => {
  expect(WORDBOOK).toHaveLength(132)
  const all = WORDBOOK.map(({ word }) => goesWith(word))
  expect(new Set(all).size).toBe(132)
  for (const { word } of WORDBOOK) {
    for (const isInTerminal of [false, true]) {
      const which = goesWith(word, 'ponder', {}, isInTerminal)
      expect([word, which === goesWith(word), goesWith(word.toUpperCase()) === which]).toEqual([word, true, true])
      const one = sillyAt(which, isInTerminal)
      expect([word, one?.plays !== undefined, (one?.lasts ?? 0) >= 40, (one?.lasts ?? 999) <= 110]).toEqual([word, true, true, true])
    }
  }
  expect([goesWith('Sauteing') === goesWith('Sautéing'), goesWith("Beboppin'") === goesWith('Beboppin’')]).toEqual([true, true])
  expect([goesWith('Thinking'), goesWith('Working'), goesWith(''), goesWith(undefined)]).toEqual([undefined, undefined, undefined, undefined])
  // His own go with their words as ever, where he can do them.
  expect([SILLIES[goesWith('Smooshing') ?? -1]?.id, goesWith('Smooshing', 'think', {}, true)]).toEqual(['bonk', undefined])
})

test('every one of them can be drawn from getting up to sitting down again, on his feet and at each desk', () => {
  for (const [i, { word }] of WORDBOOK.entries()) {
    for (const isInTerminal of [false, true]) {
      const which = goesWith(word) ?? -1
      const lasts = sillyAt(which, isInTerminal)?.lasts ?? 0
      const moments = [{ t: 0, into: 1, up: 0.3 }, ...[0.1, 0.25, 0.4, 0.55, 0.7, 0.85].map(part => ({ t: lasts * part, into: 1, up: 1 })), { t: lasts / 2, into: 0.4, up: 0.5 }, { t: lasts, into: 0.2, up: 0.2 }]
      for (const { t, into, up } of moments)
        for (const [act, computer] of [['ponder', 0], ['think', i % 5]] as const) {
          const draw = (): readonly unknown[][] => frame(act, 30, computer, undefined, undefined, 0, undefined, false, { silly: { which, t, into, up } }) as never
          const parts = isInTerminal ? inText(draw) : draw()
          expect([word, act, t, parts.length > 5, parts.every(part => part.slice(0, 4).every(Number.isFinite))]).toEqual([word, act, t, true, true])
        }
    }
  }
})

test('at his desk the screen is gone while he is up, and back where it was after it', () => {
  const which = goesWith('Baking') ?? -1
  for (let computer = 0; computer < 5; computer++) {
    const at = (up: number, t: number, into = 1): string => JSON.stringify(frame('think', 30, computer, undefined, undefined, 0, undefined, false, { silly: { which, t, into, up } }))
    const onHisFeet = JSON.stringify(frame('ponder', 30, 0, undefined, undefined, 0, undefined, false, { silly: { which, t: 40, into: 1 } }))
    expect([computer, at(1, 40)]).toEqual([computer, onHisFeet])
    expect([computer, at(0, 0).length > onHisFeet.length / 3, computerAt(computer) !== undefined]).toEqual([computer, true, true])
  }
})

/** Takes all of that in, one after the other. */
const told = (mind: Mind, given: object, ...all: News[]): Mind => all.reduce((now, news) => hear(now, news, { chosen: {}, random: () => 0.99, ...given }), mind)
const ASKED: News = { is: 'asked', by: 'person', over: [], isOngoing: false, isMeanwhile: false }
const THINKS: News[] = [{ is: 'asks' }, { is: 'thinks' }]

test('he acts a word out once in a response, as soon as he thinks, and has it to do again in the next', () => {
  const its = goesWith('Baking')
  const begun = told(AT_FIRST, {}, ASKED, { is: 'begins', at: undefined }, ...THINKS)
  expect(begun.silly).toBe(undefined)
  const baking = told(begun, {}, { is: 'word', word: 'Baking' })
  expect([baking.silly, wantsWord(baking)]).toEqual([its, false])
  // Too short a think, so he still has it to do at his desk.
  const again = told(baking, {}, { is: 'tool', id: '1', act: 'command' }, { is: 'answered' }, { is: 'toolOver', id: '1' }, ...THINKS)
  expect([again.last, again.silly]).toEqual(['think', its])
  // What somebody else says he did is nothing to him.
  expect(told(again, {}, { is: 'did', which: (its ?? 0) + 1 })).toBe(again)
  const done = told(again, {}, { is: 'did', which: its ?? -1 })
  expect([done.did, done.silly, wantsWord(done)]).toEqual([['Baking'], undefined, false])
  const later = told(done, {}, { is: 'tool', id: '2', act: 'command' }, { is: 'answered' }, { is: 'toolOver', id: '2' }, ...THINKS)
  expect([later.silly, wantsWord(later)]).toEqual([undefined, true])
  const next = told(later, {}, ASKED, { is: 'begins', at: undefined }, ...THINKS)
  expect([next.did, next.silly]).toEqual([[], its])
})

test('with silly thinks set to never he acts out no words either', () => {
  expect(told(AT_FIRST, { dials: { silly: 'never' } }, { is: 'word', word: 'Baking' }, ASKED, { is: 'begins', at: undefined }, ...THINKS).silly).toBe(undefined)
})

// ---- On Claude Code's line ----

const engine = (on: On, kept: Record<string, unknown> = {}): { told: Doing[]; lines: string[]; clock: ReturnType<typeof mock.clock> } => {
  const clock = mock.clock(on, { now: 1_000_000 })
  const [all, lines]: [Doing[], string[]] = [[], []]
  mock.env(on, {})
  mock.store(on, kept)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('agent.list', () => ({ value: [] }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('state.get', { key: 'crew' }, () => ({ value: { value: all.at(-1), version: all.length } }))
  on('state.set', { key: 'crew' }, (_, e) => {
    all.push(e.value as Doing)
    return { value: { isSet: true, version: all.length } }
  })
  on('ui.render', { component: 'Spinner' }, ($, e) => {
    lines.push(e.props.word)
    const { Text } = $.ui.resolve(e)
    return <Text>{e.props.word}</Text>
  })

  return { told: all, lines, clock }
}
const show = async ($: Engine, clock: ReturnType<typeof mock.clock>, surface: 'terminal' | 'desktop', word: string, message: string | null = null): Promise<void> => {
  await (await $.ui.mount({ plugin: 'busy-clawd', component: 'Spinner', requestId: 's1', props: { word, message, suffix: '…', mode: 'thinking' }, surface } as never)).unmount()
  await clock.advance(5)
}

test('asked for, the line in the app gets a word he can act out, and only where it had nothing to say', async ($, on) => {
  const { told: all, lines, clock } = engine(on, { appWords: 'on' })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const seen = new Set<string>()
  for (let i = 0; i < 12; i++) {
    await $.turn.start({ text: 'Hello', turnId: `t${i}` })
    for (const [word, message] of [['Working', null], ['Creating notes.md', null], ['Working', 'Reading'], ['Working', null]] as const) await show($, clock, 'desktop', word, message)
    const [first = '', step, said, again] = lines.slice(-4)
    expect([wordsFor().includes(first), step, said, again]).toEqual([true, 'Creating notes.md', 'Working', first])
    expect([first, all.at(-1)?.silly]).toEqual([first, goesWith(first, 'ponder')])
    seen.add(first)
    await $.turn.complete({ turnId: `t${i}`, answer: 'x', durationMs: 1, isAborted: false, reason: 'answer' })
  }
  expect(seen.size > 6).toBe(true)
})

test('as he comes, he acts out the words a terminal shows', async ($, on) => {
  const { told: all, lines, clock } = engine(on)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.advance(1000)
  await $.turn.start({ text: 'Hello', turnId: 't1' })
  await show($, clock, 'terminal', 'Baking')
  expect([lines.at(-1), all.at(-1)?.silly]).toEqual(['Baking', goesWith('Baking')])
})

// In the app that is how he comes, whatever was picked in a terminal.
for (const [surface, kept] of [['desktop', {}], ['desktop', { wordplay: 'on' }], ['desktop', { appWords: 'off' }], ['terminal', { wordplay: 'off', appWords: 'on' }]] as const)
  test(`turned off, he takes no notice of them, and the line stays as it is: ${surface}, ${JSON.stringify(kept)}`, async ($, on) => {
    const { told: all, lines, clock } = engine(on, { ...kept, dials: { silly: 'never' } })
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    // What was picked is there by then.
    await clock.advance(1000)
    await $.turn.start({ text: 'Hello', turnId: 't1' })
    const word = surface === 'desktop' ? 'Working' : 'Baking'
    await show($, clock, surface, word)
    expect([lines.at(-1), all.at(-1)?.silly]).toEqual([word, undefined])
  })
