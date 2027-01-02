import { expect } from 'claude-code/testing'

import type { Act } from '../types'
import { actOf, AT_FIRST, doingOf, hear, isTimeAsked, waitsOf } from './mind'
import type { Given, Mind } from './mind'
import type { News } from './news'
import { test } from './patient'
import { COMPUTER, COMPUTERS } from './scenes'
import type { Listed } from './team'

// What he makes of whatever happens, by itself: nothing here is drawn, and there is no engine and no clock.

/** No chance: always the first that is possible, and nothing silly. */
const GIVEN: Given = { chosen: {}, random: () => 0.5 }
const after = (...all: (News | News['is'])[]): Mind => from(AT_FIRST, ...all)
const from = (mind: Mind, ...all: (News | News['is'])[]): Mind => all.reduce((now, news) => hear(now, typeof news === 'string' ? ({ is: news } as News) : news, GIVEN), mind)
const asked = (by: 'person' | 'phone' | 'session' | 'agent' | 'schedule' | 'note' = 'person', more: { over?: readonly string[]; isOngoing?: boolean; isMeanwhile?: boolean } = {}): News => ({ is: 'asked', by, over: [], isOngoing: false, isMeanwhile: false, ...more })
const begins = (at?: number): News => ({ is: 'begins', at })
const ends = (how: 'answer' | 'refusal' | 'error' | 'aborted' = 'answer'): News => ({ is: 'ends', how })
const writes = (act: Act, id?: string): News => ({ is: 'writes', act, ...(id !== undefined && { id }) })
const tool = (id: string, act: Act): News => ({ is: 'tool', id, act })
const over = (id: string): News => ({ is: 'toolOver', id })
const began = (id: string): News => ({ is: 'agentBegan', id })
const ended = (id: string, how?: 'failed' | 'stopped'): News => ({ is: 'agentEnded', id, how })
const out = { how: 'slump', isAtDesk: false, from: 0 }
const spent: News = { is: 'usage', spent: out }
const command = (id: string): News => ({ is: 'leftRunning', one: { id, kind: 'command' } })
const isAt = (id: string, parent?: string, is: Listed['is'] = 'working'): Listed => ({ id, is, ...(parent !== undefined && { parent }) })
const BUSY = [asked(), begins(), 'asks'] as const
const waits = (mind: Mind): string[] => waitsOf(mind).flatMap(some => Object.keys(some))

test('in a terminal he only ever falls asleep on the big keyboard, wherever he was and whatever he was to do, and in the app where he was', () => {
  const BIG = COMPUTER.turns.findIndex(({ id }) => id === 'big')
  const told = (mind: Mind, how: string, isInTerminal: boolean): unknown[] => {
    const { act, computer, spent: its } = doingOf(hear(mind, { is: 'usage', spent: { ...out, how } }, { ...GIVEN, isInTerminal }))
    return [act, computer, its?.how, its?.isAtDesk]
  }
  for (let computer = 0; computer < COMPUTERS; computer++) {
    const [onFeet, atDesk] = [{ ...AT_FIRST, computer }, { ...AT_FIRST, computer, isAtDesk: true }]
    for (const how of ['slump', 'nightcap', 'bar']) {
      for (const mind of [onFeet, atDesk]) expect([computer, how, told(mind, how, true)]).toEqual([computer, how, ['spent', BIG, 'slump', true]])
      expect([told(onFeet, how, false), told(atDesk, how, false)]).toEqual([['spent', computer, how, false], ['spent', computer, how, true]])
    }
  }
  // One that is still at something else, from an earlier version.
  const last = { ...doingOf(AT_FIRST), act: 'spent' as const, computer: 4, spent: { ...out, how: 'nightcap' } }
  const again = doingOf(hear(AT_FIRST, { is: 'reloaded', last }, { ...GIVEN, isInTerminal: true }))
  expect([again.computer, again.spent]).toEqual([BIG, { ...out, how: 'slump', isAtDesk: true }])
  // The next message finds him somewhere else.
  const asleep = hear({ ...AT_FIRST, computer: 0 }, spent, { ...GIVEN, isInTerminal: true })
  for (let i = 0; i < 10; i++) expect(hear(asleep, begins(), { ...GIVEN, random: () => i / 10, isInTerminal: true }).computer).not.toBe(BIG)
})

test('which wins: compacting, out of usage, not getting through, and then whatever Claude is doing', () => {
  const all = after(...BUSY, writes('code'), 'stuck', spent, { is: 'compacts', id: 1 })
  expect(actOf(all)).toBe('compact')
  const noMore = from(all, { is: 'compacted', id: 1, isDone: true })
  expect(actOf(noMore)).toBe('spent')
  expect(actOf(from(noMore, { is: 'usage', spent: undefined }))).toBe('stuck')
  expect(actOf(from(noMore, 'through'))).toBe('code')
  // As long as anyone works for him he stays up.
  expect(actOf(from(noMore, began('a')))).toBe('stuck')
})

test('what is left when something ends: a tool of his own, what he is writing, his agents, and then thinking', () => {
  const all = after(...BUSY, tool('1', 'team'), began('a'), tool('2', 'command'), tool('3', 'read'), writes('reply'))
  expect(actOf(all)).toBe('reply')
  expect(actOf(from(all, over('3')))).toBe('command')
  expect(actOf(from(all, over('3'), over('2')))).toBe('reply')
  expect(actOf(from(all, 'answered'))).toBe('read')
  expect(actOf(from(all, 'answered', over('3'), over('2')))).toBe('team')
  expect(actOf(from(all, 'answered', over('3'), over('2'), over('1')))).toBe('think')
  // One that ends after its response was stopped changes nothing any more.
  const stopped = from(all, ended('a'), ends('aborted'))
  expect(from(stopped, over('2'))).toBe(stopped)
})

test('before any agent has begun he is still writing what it should do', () => {
  const calling = after(...BUSY, writes('team'), tool('1', 'team'), 'answered')
  expect(actOf(calling)).toBe('reply')
  expect(actOf(from(calling, began('a')))).toBe('team')
})

test('he thinks on his feet until he has sat down to work, and then at his desk', () => {
  const thinks = after(asked(), begins(), 'asks', 'thinks')
  expect(actOf(thinks)).toBe('ponder')
  expect(actOf(from(thinks, writes('code'), 'thinks'))).toBe('think')
  expect(actOf(from(thinks, { is: 'letter', way: 'out' }))).toBe('think')
  expect(actOf(from(thinks, began('a')))).toBe('think')
})

test('one computer for each response, but the same if he is cut in on, or an agent reports back', () => {
  const done = after(...BUSY, writes('code'), 'answered', ends(), { is: 'endedAt', at: 100_000 })
  const next = (by: 'person' | 'agent', at: number): number => from(done, asked(by), begins(at)).computer
  expect(isTimeAsked(from(done, asked()))).toBe(true)
  expect(next('person', 102_400)).toBe(done.computer)
  expect(next('person', 102_600)).not.toBe(done.computer)
  expect(next('agent', 900_000)).toBe(done.computer)
  // After an interruption he sits there for longer.
  const cut = after(...BUSY, writes('code'), 'answered', ends('aborted'), { is: 'endedAt', at: 100_000 })
  expect(actOf(cut)).toBe('pause')
  expect(from(cut, asked(), begins(129_000)).computer).toBe(cut.computer)
  expect(from(cut, asked(), begins(131_000)).computer).not.toBe(cut.computer)
})

test('how a response ends', () => {
  const working = after(...BUSY, writes('code'), 'answered')
  expect(actOf(from(working, ends()))).toBe('done')
  expect(actOf(from(working, ends('aborted')))).toBe('pause')
  expect(actOf(after(...BUSY, ends('aborted')))).toBe('idle')
  expect(actOf(from(working, 'toldNo', ends()))).toBe('idle')
  expect(actOf(from(working, { is: 'failed', why: 'noAnswer' }, ends('error')))).toBe('lost')
  expect(actOf(from(working, { is: 'failed', why: 'other' }, ends('error')))).toBe('pause')
})

test('after a no to a permission he is on his feet at once, and the next message is like any other', () => {
  const working = after(...BUSY, writes('code'), 'answered')
  const saysNo = ['toldNo', ends(), { is: 'endedAt', at: 100_000 }] as const
  const isToldNo = (mind: Mind): boolean => doingOf(mind).isToldNo === true
  const told = from(working, ...saysNo)
  expect([actOf(told), isToldNo(told), told.isAtDesk]).toEqual(['idle', true, false])
  // He isn't told before the response is over: until then nobody knows whether it is.
  expect(isToldNo(from(working, 'toldNo'))).toBe(false)
  // However soon the next one comes, he thinks about it on his feet, and it is another job.
  for (const at of [100_100, 120_000, 900_000]) {
    const next = from(told, asked(), begins(at))
    expect([at, actOf(next), isToldNo(next), next.computer === told.computer]).toEqual([at, 'ponder', false, false])
    expect([at, actOf(from(next, 'asks', writes('reply'), 'answered', ends()))]).toEqual([at, 'done'])
  }
  // Also if he had only news to look at, or hadn't sat down yet.
  expect(actOf(from(told, asked('schedule'), begins(200_000), 'asks', writes('command'), ...saysNo))).toBe('idle')
  expect(actOf(after(...BUSY, ...saysNo))).toBe('idle')
  // Claude goes on after all, and he with it.
  const goesOn = from(working, 'toldNo', 'asks', 'thinks')
  expect([actOf(goesOn), actOf(from(goesOn, 'answered', ends())), isToldNo(from(goesOn, 'answered', ends()))]).toEqual(['think', 'done', false])
  // While anyone is still working for him he stays at his desk with them, and gets up as he always does afterwards.
  const watching = from(working, tool('1', 'team'), began('a'), over('1'), ...saysNo)
  expect([actOf(watching), isToldNo(watching), watching.isAtDesk]).toEqual(['team', false, true])
  expect([actOf(from(watching, ended('a'))), isToldNo(from(watching, ended('a')))]).toEqual(['idle', false])
  // Stopped by hand is something else.
  const stopped = from(working, ends('aborted'))
  expect([actOf(stopped), isToldNo(stopped), stopped.isAtDesk]).toEqual(['pause', false, true])
})

test('with agents still at work he keeps an eye on them, and only celebrates once they are done as well', () => {
  const waiting = after(...BUSY, tool('1', 'team'), began('a'), began('b'), over('1'), 'answered', ends())
  expect(actOf(waiting)).toBe('team')
  expect(actOf(from(waiting, ended('a')))).toBe('team')
  expect(actOf(from(waiting, ended('a'), ended('b')))).toBe('done')
  expect(actOf(from(waiting, ended('a'), ended('b', 'failed')))).toBe('idle')
})

test('nothing is celebrated that nobody asked for, unless there was something before it that he had yet to', () => {
  const again = [asked('schedule'), begins(), 'asks', 'thinks', 'answered', ends()] as const
  const before = after(...BUSY, writes('code'), 'answered', ends(), { is: 'endedAt', at: 100_000 })
  expect(actOf(from(before, ...again))).toBe('pause')
  expect(actOf(from(before, asked('schedule'), begins(100_500), 'asks', 'thinks', 'answered', ends()))).toBe('done')
  // Someone writes in the middle of it.
  expect(actOf(from(before, asked('schedule'), begins(), asked('person', { isMeanwhile: true }), 'asks', ends()))).toBe('done')
  // The first thing in a session is as good as a message.
  expect(actOf(after(...again))).toBe('done')
  // What was started in such a response is no more than news when it is over.
  const started = from(before, asked('schedule'), begins(), 'asks', tool('1', 'command'), { is: 'started', ids: ['x'] }, over('1'), ends(), { is: 'endedAt', at: 200_000 })
  expect(actOf(from(started, asked('note', { over: ['x'] }), begins(), 'asks', ends()))).toBe('pause')
  expect(actOf(from(started, asked('note', { over: ['y'] }), begins(), 'asks', ends()))).toBe('done')
})

test('out of usage a message wakes him, but not an agent that reports back', () => {
  const asleep = after(...BUSY, writes('code'), 'answered', { is: 'failed', why: 'noUsage' }, ends('error'), spent)
  expect([actOf(asleep), asleep.isAtDesk, asleep.line.spent?.isAtDesk, asleep.line.isUnsure]).toEqual(['spent', false, true, true])
  expect(actOf(from(asleep, asked('agent'), begins()))).toBe('spent')
  const woken = from(asleep, asked(), begins())
  expect([actOf(woken), woken.line.isUnsure]).toEqual(['ponder', true])
  // Stopped before anything came of it there is still no telling, and once something got through there is.
  expect(from(woken, ends('aborted')).line.isUnsure).toBe(true)
  expect(from(woken, 'asks', 'through', ends('aborted')).line.isUnsure).toBe(false)
})

test('he minds the second failed try in a row, or the first if nothing comes after it', () => {
  const failed = after(...BUSY, 'triesAgain')
  expect([actOf(failed), waits(failed)]).toEqual(['ponder', ['a try failed']])
  expect(actOf(from(failed, 'triesAgain'))).toBe('stuck')
  const stuck = from(failed, 'stuck')
  expect(actOf(stuck)).toBe('stuck')
  // The next may have arrived, and if that isn't reported as failed it has.
  expect(waits(from(stuck, 'maybeThrough'))).toEqual(['something arrives'])
  expect(waits(from(stuck, 'maybeThrough', 'triesAgain'))).toEqual([])
  expect([actOf(from(stuck, 'through')), waits(from(stuck, 'through'))]).toEqual(['think', []])
  // Without a request nothing is tried again.
  expect(from(after(), 'triesAgain').line.waits).toEqual({})
})

test('messages are numbered, and only the latest are kept', () => {
  const letter: News = { is: 'letter', way: 'in' }
  expect(doingOf(after(...BUSY, letter, ends(), asked(), begins(), letter, ends())).mail).toEqual([{ id: 1, way: 'in' }, { id: 2, way: 'in' }])
  const many = after(...BUSY, ...Array.from({ length: 20 }, () => letter), ends())
  expect(doingOf(many).mail?.map(({ id }) => id)).toEqual([13, 14, 15, 16, 17, 18, 19, 20])
  // He has no hands free for one, or no response to read it in.
  expect(doingOf(after(...BUSY, { is: 'compacts', id: 1 }, letter)).mail).toBe(undefined)
  expect(doingOf(after(letter)).mail).toBe(undefined)
  // The one that starts a response he reads in it, sitting down.
  const reads = after(asked('session'), begins())
  expect([actOf(reads), doingOf(reads).mail]).toEqual(['think', [{ id: 1, way: 'in' }]])
})

test('an agent of an agent sits with it, and finds another place once that is done', () => {
  const all = [isAt('a'), isAt('b', 'a'), isAt('c', 'b')]
  const deep = after(...BUSY, began('a'), 'startsAgents', began('b'))
  // Until somebody has looked who started it, it is nowhere.
  expect([doingOf(deep).helpers, doingOf(deep).tiny]).toEqual([[0], undefined])
  const seated = from(deep, { is: 'placed', id: 'b', all }, began('c'))
  expect([doingOf(seated).helpers, doingOf(seated).tiny]).toEqual([[0], [{ id: 1, of: 0 }, { id: 2, of: 0 }]])
  const left = from(seated, ended('a'))
  expect([doingOf(left).helpers, doingOf(left).tiny]).toEqual([[1], [{ id: 2, of: 1 }]])
})

test('a list of his agents counts for less than what was heard since it was asked for', () => {
  const two = after(...BUSY, began('a'), began('b'))
  const asOf = two.team.heard
  const list: News = { is: 'counted', asOf, all: [isAt('a'), isAt('b', undefined, 'done'), isAt('c')] }
  expect(doingOf(from(two, list)).helpers).toEqual([0, 2])
  expect(doingOf(from(two, ended('a'), ended('b'), began('b'), list)).helpers).toEqual([1, 2])
  // One that is of the last conversation says nothing about this.
  const cleared = from(two, 'startsOver')
  expect(from(cleared, list)).toBe(cleared)
  expect(doingOf(from(cleared, { ...list, asOf: cleared.team.heard })).helpers).toEqual([0, 2])
})

test('a message brings back the mini of an agent without work for a moment, and one that works reads it where it is', () => {
  const one = after(...BUSY, began('a'), ended('a'))
  const sends = from(one, 'sends', began('a'))
  // It only began for the message, so its mini comes with that.
  expect(doingOf(sends).helpers).toEqual([])
  const all = [{ ...isAt('a'), name: 'Ann' }]
  const read = from(sends, { is: 'sent', to: 'Ann', all })
  expect([doingOf(read).helpers, doingOf(read).mail]).toEqual([[0], [{ id: 1, way: 'out', to: 0 }]])
  expect(waits(from(one, 'sends', { is: 'sent', to: 'a', all }))).toEqual(['0 leaves'])
  expect(doingOf(from(one, 'sends', { is: 'sent', all: [] })).mail).toBe(undefined)
})

test('what is left running beside him goes on until the last is over, however he hears of it', () => {
  const two = after(...BUSY, command('x'), command('y'), ends())
  const shell = (...all: News[]): string | undefined => doingOf(from(two, ...all)).shell
  expect(shell({ is: 'over', id: 'x', how: 'failed' })).toBe('running')
  expect(shell({ is: 'over', id: 'x', how: 'failed' }, { is: 'over', id: 'y', how: 'completed' })).toBe('completed')
  expect(shell({ is: 'forgotten', kind: 'command' })).toBe('stopped')
  // One that isn't listed any more has ended, but the note that says how may only come now.
  const unlisted = from(two, { is: 'listed', all: [{ id: 'y', kind: 'command' }] })
  expect([doingOf(unlisted).shell, waits(unlisted)]).toEqual(['running', ['forgets every command', 'a note about x']])
  // Listed again before that note could come, it is still running and no note about it is waited for any more.
  const listedAgain = from(unlisted, { is: 'listed', all: [{ id: 'x', kind: 'command' }, { id: 'y', kind: 'command' }] })
  expect([doingOf(listedAgain).shell, waits(listedAgain)]).toEqual(['running', ['forgets every command']])
  expect(doingOf(from(listedAgain, { is: 'over', id: 'x', how: 'completed' })).shell).toBe('running')
  // What an agent left running is none of his.
  expect(doingOf(after(...BUSY, { is: 'theirs', id: 'z' }, { is: 'listed', all: [{ id: 'z', kind: 'command' }] })).shell).toBe(undefined)
  // Another conversation changes nothing about it.
  expect(doingOf(from(two, 'startsOver')).shell).toBe('running')
  // A watch goes by itself, and only its news is counted.
  const watches = from(two, { is: 'leftRunning', one: { id: 'm', kind: 'watch' } })
  const { shell: its, watch } = doingOf(from(watches, { is: 'over', id: 'm', how: 'completed' }))
  expect([its, watch, waits(watches)]).toEqual(['running', 'completed', ['forgets every command', 'forgets every watch']])
  expect(doingOf(from(watches, 'startsOver')).watch).toBe('running')
  const note = { is: 'asked', by: 'note', over: [], isOngoing: true, isMeanwhile: false } as const
  expect([doingOf(from(two, note)).news, doingOf(from(watches, note, note)).news, doingOf(from(watches, { ...note, isMeanwhile: true })).news]).toEqual([undefined, 2, undefined])
})

test('a shield is there from a refusal on, or while you are asked how to go on, and until something new happens', () => {
  const refused = after(...BUSY, writes('code'), ends('refusal'))
  expect([actOf(refused), refused.isAtDesk, actOf(after(asked(), begins(), ends('refusal'))), actOf(after(...BUSY, ends('aborted')))]).toEqual(['shielded', true, 'shielded', 'idle'])
  // His agents have nothing to do with it, nor has anything that runs beside him.
  const withAgent = from(after(...BUSY, began('a')), ends('refusal'))
  expect([actOf(withAgent), actOf(from(withAgent, ended('a'))), actOf(from(refused, command('b'), { is: 'over', id: 'b', how: 'completed' }))]).toEqual(['shielded', 'shielded', 'shielded'])
  // However long he has sat there, he goes on at the same computer.
  const next = from(refused, { is: 'endedAt', at: 0 }, asked(), 'comesUp')
  expect([actOf(next), actOf(from(next, begins(9e9))), from(next, begins(9e9)).computer]).toEqual(['shielded', 'think', refused.computer])
  expect([actOf(from(refused, 'startsOver')), actOf(from(refused, { is: 'compacts', id: 1 }, { is: 'compacted', id: 1, isDone: true }))]).toEqual(['idle', 'idle'])
  // A request that is stopped is no more than a hint, as Claude Code may go on by itself. It counts until something has got through.
  const flagged = from(after(...BUSY), 'flagged', 'answered')
  expect([actOf(flagged), actOf(from(flagged, 'waitsForYou')), actOf(from(flagged, 'asks', 'maybeThrough'))]).toEqual(['ponder', 'ponder', 'ponder'])
  const isAsked = from(flagged, 'asks', 'waitsForYou')
  expect([actOf(isAsked), actOf(from(isAsked, 'answered', 'asks')), actOf(from(isAsked, 'answered', ends('aborted'))), actOf(from(isAsked, 'through', 'thinks'))]).toEqual(['shielded', 'think', 'shielded', 'think'])
  expect([actOf(from(flagged, 'asks', 'through', 'waitsForYou')), actOf(from(flagged, ends(), asked(), begins(), 'asks', 'waitsForYou')), actOf(after(...BUSY, 'waitsForYou'))]).toEqual(['ponder', 'ponder', 'ponder'])
})

test('loaded afresh he picks up where he was', () => {
  const was = after(...BUSY, writes('code'), { is: 'letter', way: 'in' }, began('a'), ends('aborted'))
  const now = after({ is: 'reloaded', last: doingOf(was) })
  expect(doingOf(now)).toEqual({ act: 'idle', task: 'code', computer: was.computer, helpers: [], born: 1, mail: [{ id: 1, way: 'in' }], copy: 1 })
  // With a shield on his screen that is still there.
  const refused = after({ is: 'reloaded', last: doingOf(from(was, asked(), begins(), ends('refusal'))) })
  expect([doingOf(refused).act, refused.isAtDesk]).toEqual(['shielded', true])
  // And he goes on counting from there, or one of them would be taken for the last.
  expect(doingOf(from(now, ...BUSY, { is: 'letter', way: 'in' }, ends())).mail?.map(({ id }) => id)).toEqual([1, 2])
})

test('there is a note while anything waits for its time, through `/clear` and a reload, until the last of it has gone off', () => {
  const says = (mind: Mind): [boolean, number | undefined] => [doingOf(mind).note === true, doingOf(mind).calls]
  const both = after(...BUSY, { is: 'planned', once: 1, often: 1 }, ends())
  expect(says(both)).toEqual([true, undefined])
  expect(hear(both, { is: 'planned', once: 1, often: 1 }, GIVEN)).toBe(both)
  // Which of them it was isn't said. One that comes again stays.
  expect(says(from(both, asked('schedule'), asked('schedule')))).toEqual([true, 2])
  const once = from(both, { is: 'planned', once: 2, often: 0 })
  expect([asked('schedule'), asked('schedule', { isMeanwhile: true })].map(goesOff => says(from(once, goesOff)))).toEqual([[true, 1], [true, 1]])
  expect(says(from(once, asked('schedule'), asked('schedule')))).toEqual([false, 2])
  expect(says(from(once, asked('schedule'), asked('schedule'), asked('schedule')))).toEqual([false, 2])
  expect(says(from(once, asked('person'), asked('note')))).toEqual([true, undefined])
  expect(says(from(once, 'startsOver'))).toEqual([true, undefined])
  expect(says(after({ is: 'reloaded', last: doingOf(from(once, asked('schedule'))) }))).toEqual([true, 1])
})

test('a message from the person’s phone is one like any other, but for being counted if nothing else goes on', () => {
  const [here, there] = [after(asked(), 'comesUp', begins()), after(asked('phone'), 'comesUp', begins())]
  expect([doingOf(there), doingOf(there).pings]).toEqual([{ ...doingOf(here), pings: 1 }, 1])
  expect(doingOf(from(there, asked('phone', { isMeanwhile: true }))).pings).toBe(1)
})

const generator = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const frozen = <T,>(value: T): T => {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) Object.values(Object.freeze(value)).forEach(frozen)
  return value
}
/** Anything at all, in any order, also what never happens. */
const anything = (random: () => number, mind: Mind, at: number): News => {
  const one = <T,>(all: readonly T[]): T => all[Math.floor(random() * all.length)] as T
  const id = one(['a', 'b', 'c', 'd', 'e', 'f', '__proto__', 'constructor'])
  const all = (): Listed[] => ['a', 'b', 'c', 'd', 'e', 'f'].filter(() => random() < 0.7).map(id => isAt(id, random() < 0.5 ? one(['a', 'b', 'c', 'd']) : undefined, one(['working', 'working', 'notYet', 'done', 'failed', 'stopped'])))
  const act = one<Act>(['command', 'reply', 'code', 'read', 'web', 'team'])
  const kinds: (() => News)[] = [
    () => asked(one(['person', 'phone', 'session', 'agent', 'schedule', 'note']), { over: random() < 0.5 ? [id] : [], isOngoing: random() < 0.3, isMeanwhile: mind.isInTurn }),
    () => begins(random() < 0.8 ? at : undefined),
    () => ({ is: 'comesUp' }),
    () => ends(one(['answer', 'answer', 'refusal', 'error', 'aborted'])),
    () => ({ is: 'endedAt', at }),
    () => ({ is: one(['toldNo', 'asks', 'asks', 'flagged', 'waitsForYou', 'answered', 'thinks', 'triesAgain', 'triesAgain', 'stuck', 'maybeThrough', 'through', 'through', 'startsAgents', 'sends']) }),
    () => (random() < 0.1 ? { is: 'startsOver' } : { is: 'thinks' }),
    () => writes(act, random() < 0.2 ? id : undefined),
    () => tool(id, act),
    () => over(id),
    () => ({ is: 'compacts', id: 1 + Math.floor(random() * 3) }),
    () => ({ is: 'compacted', id: 1 + Math.floor(random() * 3), isDone: random() < 0.5 }),
    () => ({ is: 'failed', why: one(['noAnswer', 'noUsage', 'noEntry', 'other']) }),
    () => (random() < 0.4 ? spent : { is: 'usage', spent: undefined }),
    () => began(id),
    () => began(id),
    () => ended(id, one([undefined, 'failed', 'stopped'])),
    () => ({ is: 'placed', id, all: all() }),
    () => ({ is: 'counted', all: all(), asOf: mind.team.heard - Math.floor(random() * 3) }),
    () => ({ is: 'sent', all: all(), ...(random() < 0.8 && { to: id }) }),
    () => ({ is: 'letter', way: one(['in', 'out']) }),
    () => command(id),
    () => ({ is: 'theirs', id }),
    () => ({ is: 'leftRunning', one: { id, kind: 'watch' } }),
    () => ({ is: 'listed', all: random() < 0.5 ? [] : [{ id, kind: one(['command', 'watch']) }] }),
    () => ({ is: 'over', id, how: one(['completed', 'failed', 'stopped']) }),
    () => ({ is: 'started', ids: [id] }),
    () => ({ is: 'word', word: one(['Juggling', 'Thinking', '']) }),
    () => ({ is: 'planned', once: Math.floor(random() * 3), often: Math.floor(random() * 2) }),
    () => ({ is: 'fills', full: random() * 1.2 }),
    () => ({ is: one(['page', 'mishap']) }),
    () => ({ is: 'planMode', isPlanning: random() < 0.5 }),
  ]
  // What he waits for comes as well, sooner or later.
  const due = waitsOf(mind).flatMap(some => Object.values(some))

  return due.length > 0 && random() < 0.1 ? one(due).then : one(kinds)()
}

test('whatever happens, in any order, this always holds', () => {
  for (let seed = 1; seed <= 150; seed++) {
    const random = generator(seed)
    // Now and then he only celebrates long answers, and then he counts how long each takes.
    const dials = seed % 4 === 0 ? { cheer: 60, silly: 1, pause: 5 } : {}
    const given: Given = { chosen: seed % 3 === 0 ? { 'computer/*': false } : {}, dials, random }
    let mind = AT_FIRST
    let at = 1_000_000
    const lately: string[] = []
    const holds = (is: boolean, what: string): void => {
      if (!is) throw new Error(`${what}, with seed ${seed} after ${lately.slice(-6).join(' ')}`)
    }
    for (let i = 0; i < 120; i++) {
      const news = anything(random, mind, (at += random() * 4000))
      lately.push(JSON.stringify(news))
      // Nothing he knew is changed in place, or it would throw here.
      const now = hear(frozen(mind), news, given)
      const doing = doingOf(now)
      const { working, agents } = now.team
      const numbers = agents.flatMap(({ number }) => (number === undefined ? [] : [number]))
      const minis = working.filter(one => one.with === undefined && !one.isUnplaced)

      holds(JSON.stringify(JSON.parse(JSON.stringify(now))) === JSON.stringify(now) && !/null/.test(JSON.stringify({ ...now, task: 0, team: 0 })), 'he knows something that cannot be written down')
      holds(new Set(numbers).size === numbers.length && numbers.every(number => number < now.team.born), 'two agents share a number')
      holds(new Set(working.map(({ id }) => id)).size === working.length, 'an agent works twice')
      holds((doing.tiny ?? []).every(({ of }) => minis.some(({ number }) => number === of)), 'a tiny one sits with nobody')
      holds(minis.every(({ number }) => doing.looks?.some(({ id }) => id === number) === true), 'a mini has no look')
      holds(doing.act !== 'team' || working.length > 0, 'he watches nobody')
      holds(doing.act !== 'spent' || (doing.spent !== undefined && working.length === 0), 'he sleeps for no reason')
      holds(doing.act !== 'ponder' || !now.isAtDesk, 'he thinks on his feet at his desk')
      holds(!['ponder', 'think'].includes(doing.act) || now.isInTurn, 'he thinks about nothing')
      holds(doing.act !== 'stuck' || now.line.isStuck, 'he is stuck with nothing')
      holds(doing.act !== 'shielded' || (now.line.shield === 'down' && now.isAtDesk), 'there is a shield for no reason, or he is not at his desk')
      holds(doing.isQuick !== true || (doing.act === 'done' && 'cheer' in dials), 'he makes light of an answer for no reason')
      holds((doing.mail ?? []).every(({ id }, i, all) => i === 0 || id === (all[i - 1]?.id ?? 0) + 1) && (doing.mail?.length ?? 0) <= 8, 'a message is lost')
      holds(waits(now).length <= 2 + now.team.lingering.length + 1 + now.aside.running.length + Number('cheer' in dials), 'he waits for something that is over')
      mind = now
    }
    // Everything ends, and what he waits for comes.
    const ids = [...mind.team.working.map(({ id }) => id)]
    mind = [ends(), ...ids.map(id => ended(id)), { is: 'forgotten', kind: 'command' } as const, ...mind.compactions.map(id => ({ is: 'compacted', id }) as const)].reduce((now, news) => hear(now, news, given), mind)
    for (let i = 0; i < 20 && waits(mind).length > 0; i++) mind = waitsOf(mind).flatMap(some => Object.values(some)).reduce((now, { then }) => hear(now, then, given), mind)
    holds(waits(mind).length === 0, 'he still waits for something')
    holds(['idle', 'done', 'pause', 'lost', 'shielded', 'spent'].includes(actOf(mind)), `he goes on with ${actOf(mind)}`)
  }
})
