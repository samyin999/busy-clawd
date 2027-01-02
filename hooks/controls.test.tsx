import type { On } from 'claude-code'
import { expect, mock } from 'claude-code/testing'
import type { Engine, FoundElement, Mounted } from 'claude-code/testing'

import { DIAL_IDS, DIALS } from './dials'
import { test } from './patient'

// The Settings side of his wardrobe, with pictures and as a list. What each setting does to him is tested with that.

const WINDOWS = ['desktop', 'terminal', 'vscode', 'old'] as const
type Which = (typeof WINDOWS)[number]
/** Stands in for Claude Code, with a store. `old` is one from before buttons could hold anything but their label. */
const engine = (on: On, which: Which, kept = new Map<string, unknown>()): Map<string, unknown> => {
  mock.clock(on, { now: 1_000_000 })
  if (which === 'old') on('session.version', () => ({ value: { version: '2.1.336', base: '2.1.336' } }) as never)
  on('agent.list', () => ({ value: [] }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('store.get', (_, e) => ({ value: kept.get(e.key), ...(e.isVersioned === true && { version: 1 }) }) as never)
  on('store.set', (_, e) => {
    kept.set(e.key, e.value)
    return { value: undefined, ...(e.ifVersion !== undefined && { value: { isSet: true, version: 1 } }) } as never
  })

  return kept
}
type Ui = Pick<Mounted<'desktop', 'Pane'>, 'find' | 'findAll' | 'press' | 'unmount'>
const open = async ($: Engine, which: Which, bodyColumns = which === 'terminal' ? 38 : 67, placement: 'dock' | 'inline' = 'dock', side: string | null = 'side-settings'): Promise<Ui> => {
  const ui: Ui = await $.ui.mount({
    plugin: 'busy-clawd',
    component: 'Pane',
    requestId: 'wardrobe',
    props: { title: 'Clawd’s wardrobe', isFocused: which === 'terminal', bodyColumns, placement, scroll: { offset: 0, bodyRows: 40 }, view: {} },
    surface: which === 'old' ? 'desktop' : which,
  } as never)
  if (side !== null) await ui.press({ key: side })

  return ui
}
const buttons = (ui: Ui): Promise<readonly FoundElement[]> => ui.findAll({ type: 'Button' })
const keysOf = async (ui: Ui): Promise<string[]> => (await buttons(ui)).map(({ key = '' }) => key)
const labelOf = async (ui: Ui, key: string): Promise<string> => String((await ui.find({ key }))?.props.label)
const said = async (ui: Ui): Promise<string[]> => (await ui.findAll({ type: 'Text' })).map(({ text }) => text)
/** How the window writes what something is set to, and how wide the room for that is. */
const valueOf = async (ui: Ui, says: string): Promise<Record<string, unknown> | undefined> => (await ui.findAll({ type: 'Text' })).find(({ text }) => text === says)?.props
const HEADINGS = ['How he looks and moves', 'How often', 'How long']
const STEPS = [
  ['company', ['none', 'one', 'two', 'three', 'four', 'up to five'], 5],
  ...DIAL_IDS.map(id => [id, DIALS[id].steps.map(([, says]) => says), DIALS[id].steps.findIndex(([is]) => is === DIALS[id].comes)] as const),
] as const
/** A terminal has its characters in one size. */
const IDS = DIAL_IDS.filter(id => id !== 'size')
const stepsIn = (which: Which): (typeof STEPS)[number][] => STEPS.filter(([id]) => id !== 'size' || which !== 'terminal')

for (const which of WINDOWS) {
  test(`${which}: everything there is to set is on one page under a few headings, as it comes, and nothing is folded away`, async ($, on) => {
    const kept = engine(on, which)
    if (which === 'terminal') await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
    const ui = await open($, which)
    const keys = await keysOf(ui)
    const steps = (...ids: string[]): string[] => ids.flatMap(id => [`less-${id}`, `more-${id}`])
    const size = which === 'terminal' ? [] : steps('size')
    const own = which === 'terminal' ? { words: ['words-on', 'words-off'], looks: ['style-auto', 'style-blocks', 'style-quarters', 'style-pixels', 'crowd-shrink', 'crowd-one'], place: ['stand-right', 'stand-center', 'stand-left', 'fullscreen-on', 'fullscreen-off', 'classic-off', 'classic-on'] } : { words: which === 'vscode' ? [] : ['words-off', 'words-on'], looks: [], place: which === 'vscode' ? ['editor-on', 'editor-off'] : [] }
    expect(keys).toEqual(['side-cosmetics', 'side-animations', 'side-settings', ...size, ...steps('company'), 'movement-system', 'movement-always', ...own.words, ...own.looks, ...steps(...IDS), ...own.place, 'back-to-normal'])
    const texts = await said(ui)
    const headings = [...HEADINGS, ...(own.place.length > 0 ? ['Where he is'] : [])]
    expect(texts.filter(text => headings.includes(text))).toEqual(headings)
    for (const id of DIAL_IDS) expect([id, texts.some(text => text === DIALS[id].title || text.startsWith(`${DIALS[id].title}: `))]).toEqual([id, id !== 'size' || which !== 'terminal'])
    for (const [id, all, comes] of stepsIn(which)) expect([id, await labelOf(ui, `less-${id}`)]).toEqual([id, expect.stringMatching(new RegExp(`, ${all[comes]} now( \\(no further\\))?$`))])
    expect(['dials', 'company', 'movement'].some(key => kept.has(key))).toBe(false)
    await ui.unmount()
  })

  test(`${which}: a − and a + go a step at a time and do nothing at the end, a changed one is marked, and all of it goes back at once`, async ($, on) => {
    const kept = engine(on, which)
    const ui = await open($, which)
    const all = await keysOf(ui)
    for (const [id, says, comes] of stepsIn(which)) {
      const at = async (i: number): Promise<void> => {
        const value = says[i] ?? ''
        const [less, more] = [await ui.find({ key: `less-${id}` }), await ui.find({ key: `more-${id}` })]
        // What it is now is said by both of them, for whoever only hears them, and that there is nothing more that way.
        expect([id, i, String(less?.props.label).endsWith(`, ${value} now${i === 0 ? ' (no further)' : ''}`), String(more?.props.label).endsWith(`, ${value} now${i === says.length - 1 ? ' (no further)' : ''}`)]).toEqual([id, i, true, true])
        const isDim = (one: FoundElement | undefined): boolean => JSON.stringify([one?.props.dimColor, (one as { children?: unknown } | undefined)?.children]).includes('true')
        if (which !== 'desktop') expect([id, i, isDim(less), isDim(more)]).toEqual([id, i, i === 0, i === says.length - 1])
        const props = await valueOf(ui, value)
        expect([id, i, props?.color, props?.dimColor === true]).toEqual([id, i, i === comes ? undefined : 'claude', i === comes])
        expect(await keysOf(ui)).toEqual(all)
      }
      await at(comes)
      for (let i = comes; i > 0; i--) {
        await ui.press({ key: `less-${id}` })
        await at(i - 1)
      }
      await ui.press({ key: `less-${id}` })
      await at(0)
      for (let i = 1; i < says.length; i++) {
        await ui.press({ key: `more-${id}` })
        await at(i)
      }
      await ui.press({ key: `more-${id}` })
      await at(says.length - 1)
    }
    await ui.press({ key: 'movement-always' })
    expect([kept.get('dials'), kept.get('company'), kept.get('movement')]).toEqual([{ ...(which !== 'terminal' && { size: 150 }), idle: 'never', first: 'same', silly: 1, cheer: 300, sleep: 'never', pause: 300, screen: 5 }, 5, 'always'])
    await ui.press({ key: 'back-to-normal' })
    for (const [id, says, comes] of stepsIn(which)) expect([id, (await labelOf(ui, `less-${id}`)).includes(`, ${says[comes]} now`)]).toEqual([id, true])
    expect([kept.get('dials'), kept.get('company'), kept.get('movement'), await keysOf(ui)]).toEqual([{}, 5, 'system', all])
    await ui.unmount()
  })
}

test('nothing jumps about: what is between a − and a + has as much room whatever it says, and fits the window at any width', async ($, on) => {
  engine(on, 'desktop')
  for (const columns of [20, 30, 39, 45, 52, 67, 90, 140]) {
    const ui = await open($, 'desktop', columns)
    const widths = async (): Promise<number[]> => (await ui.findAll({ type: 'Box' })).flatMap(({ props }) => (typeof props.width === 'number' ? [props.width] : []))
    const before = await widths()
    for (const key of ['more-idle', 'more-idle', 'less-sleep', 'more-screen', 'less-company']) {
      await ui.press({ key })
      expect([columns, key, await widths()]).toEqual([columns, key, before])
    }
    expect([columns, before.every(width => width > 0 && width <= columns)]).toEqual([columns, true])
    await ui.press({ key: 'back-to-normal' })
    await ui.unmount()
  }
})

test('in a terminal the signs are a character with room around it, and their labels say what they do; an old Claude Code gets the words', async ($, on) => {
  engine(on, 'terminal')
  const ui = await open($, 'terminal')
  const less = await ui.find({ key: 'less-idle' })
  expect([less?.text, less?.props.label]).toEqual([' - ', 'Idles come more often, every minute now'])
  expect((await ui.find({ key: 'more-idle' }))?.text).toBe(' + ')
  await ui.unmount()
})
test('an old Claude Code has the words themselves on its buttons, as they hold nothing else', async ($, on) => {
  engine(on, 'old')
  const ui = await open($, 'old')
  for (const { text, props } of await buttons(ui)) expect([props.label, text === '' || text === props.label]).toEqual([props.label, true])
  await ui.unmount()
})

test('in a terminal nothing that is pressed changes how many buttons come before it, or the keys would end up on another one', async ($, on) => {
  engine(on, 'terminal')
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  for (const placement of ['dock', 'inline'] as const) {
    const ui = await open($, 'terminal', placement === 'dock' ? 38 : 90, placement)
    const all = await keysOf(ui)
    for (const key of [...all, ...all.slice(3)].filter(key => !key.startsWith('side-'))) {
      await ui.press({ key })
      expect([placement, key, await keysOf(ui)]).toEqual([placement, key, all])
    }
    // Above the message box there is only room for the rows themselves.
    expect([placement, (await said(ui)).some(text => text.startsWith('Always: even if'))]).toEqual([placement, placement === 'dock'])
    await ui.unmount()
  }
})

test('a window that was left open by an older version is on the side it was, and one that makes no sense is on the first', async ($, on) => {
  let left: object = {}
  on('state.get', (_, e, next) => (e.key === 'window' ? { value: { value: { tab: 'hat', who: 2, ...left }, version: 1 } } : next(e)))
  engine(on, 'desktop')
  const showing = async (which: Which): Promise<string | undefined> => {
    const ui = await open($, which, 67, 'dock', null)
    const on = (await buttons(ui)).slice(0, 3).find(({ props }) => /, showing$|\(on\)$/.test(String(props.label)))
    await ui.unmount()
    return on?.key
  }
  for (const [is, key] of [
    [{}, 'side-cosmetics'],
    [{ isActing: false }, 'side-cosmetics'],
    [{ isActing: true }, 'side-animations'],
    // Once a side was picked, that is what counts.
    [{ isActing: true, side: 'settings' }, 'side-settings'],
    [{ isActing: true, side: 'cosmetics' }, 'side-cosmetics'],
    [{ side: 'attic' }, 'side-cosmetics'],
  ] as const) {
    left = is
    for (const which of ['desktop', 'terminal', 'vscode'] as const) expect([is, which, await showing(which)]).toEqual([is, which, key])
  }
})
