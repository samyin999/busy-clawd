import { atom, read, update } from 'claude-code'
import type { ClientSurface, EngineInterface } from 'claude-code'

import type { TaskbarPlace } from '../types'
import Clawd from './clawd'
import { FRAME_MS } from './motion'
import { MOST_HELPERS } from './scenes'
import type { Part } from './scenes'
import { paint as brush } from './pixels'

/**
 * He can also stand on top of the Windows taskbar, which is picked in his wardrobe. A mod can only draw inside Claude, so
 * out there he has a small window of his own, which `taskbar.ps1` shows. What is in it is drawn right here, by the very
 * module that draws him in the app, and sent over one picture at a time: he looks and moves the same in both places.
 */
export const TASKBAR = [
  ['off', 'Off'],
  ['on', 'On'],
] as const
export const WALKING = [
  ['off', 'Off'],
  ['on', 'On'],
] as const
export const PLACES = [
  ['left', 'Left'],
  ['middle', 'Middle'],
  ['right', 'Right'],
] as const
type Switch = 'off' | 'on'
/** Until it has been looked up here, there is nothing. */
export const taskbar = atom({ plugin: 'busy-clawd', key: 'taskbar' } as const, null as Switch | null)
export const walking = atom({ plugin: 'busy-clawd', key: 'walking' } as const, null as Switch | null)
export const taskbarPlace = atom({ plugin: 'busy-clawd', key: 'taskbarPlace' } as const, null as TaskbarPlace | null)

const switchFrom = (kept: unknown): Switch => (kept === 'on' ? 'on' : 'off')
const placeFrom = (kept: unknown): TaskbarPlace => (kept === 'left' || kept === 'middle' ? kept : 'right')

/** Which it all is, for the drawing out there. */
const picked: { walk: Switch; place: TaskbarPlace } = { walk: 'off', place: 'right' }

type Props = Parameters<typeof Clawd>[0]
/** What he was last drawn with in the app, and how many times that has been told. */
let told: Props | undefined
let tellings = 0
/** Takes note of what he is drawn with in the app. It is called while the app draws, so it does nothing else. */
export function feed(props: Props): void {
  told = props
  tellings += 1
}

/** Draws him as the app would, and gives a line for the window out there whenever there is something new to show. */
export function painter(): (props: Props, told: number) => string | undefined {
  let state: { parts: Part[] } | undefined
  let every: (() => void) | undefined
  let seen = -1
  let sent = ''
  let wasBusy = false
  const surface = {
    elements: { Box: 'Box', Text: 'Text' },
    every: (_ms: number, fn: () => void) => ((every = fn), () => undefined),
    onPointer: () => () => undefined,
    post: () => undefined,
    setState: (next: { parts: Part[] }) => void (state = next),
    get state() {
      return state
    },
    isWindowFocused: true,
    isMotionReduced: false,
  } as unknown as ClientSurface<any>

  return (props, now) => {
    const isWalking = picked.walk === 'on'
    // On his walks there is nobody beside him. Where he stays put, there is room for all his minis.
    const own = { ...props, room: isWalking ? 0 : MOST_HELPERS, arrives: undefined, style: undefined, rows: undefined, isPlain: undefined }
    let drawn: unknown
    // At the left edge `taskbar.ps1` flips the picture, so the time on his clock is drawn back to front.
    brush.isMirrored = !isWalking && picked.place === 'left'
    try {
      if (now !== seen || every === undefined) drawn = Clawd(own, surface)
      seen = now
      every?.()
    } finally {
      brush.isMirrored = false
    }
    // What was drawn last is what he was given, unless a frame has come since.
    const parts = state?.parts ?? partsOf(drawn)
    if (parts === undefined) return undefined
    const isBusy = props.act !== 'idle' || props.helpers.length > 0
    // The one who has just begun to work is the one to be seen, out of all the sessions.
    const claims = isBusy && !wasBusy ? 1 : 0
    wasBusy = isBusy
    const line = `${isWalking ? 1 : 0};${picked.place};${isBusy ? 1 : 0};${parts.map(part => part.join(',')).join(';')}`
    if (line === sent && claims === 0) return undefined
    sent = line

    return `${claims};${line}\n`
  }
}

/** The boxes of a drawing that has been made but not yet set as state, as the very first one is. */
function partsOf(drawn: unknown): Part[] | undefined {
  const { children } = (drawn ?? {}) as { children?: unknown }
  if (!Array.isArray(children)) return undefined
  const boxes = children.flat() as { props?: Record<string, unknown> }[]

  return boxes.flatMap(({ props }): Part[] =>
    props === undefined ? [] : [[Math.round(Number(props.left) * (16 / 3) * 2) / 2, Math.round(Number(props.top) * 12 * 2) / 2, Math.round(Number(props.width) * (16 / 3) * 2) / 2, Math.round(Number(props.height) * 12 * 2) / 2, String(props.backgroundColor)]],
  )
}

/** Which window of his this session has open, and which start of it that is. */
let token: Awaited<ReturnType<EngineInterface['process']['open']>>['token'] | undefined
let start = 0

async function letOut($: EngineInterface): Promise<void> {
  if (token !== undefined) return
  const mine = ++start
  const env = await $.process.hookEnv()
  const script = `${env.CLAUDE_PLUGIN_ROOT}/hooks/taskbar.ps1`
  const child = await $.process.open({
    argv: ['powershell.exe', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'RemoteSigned', '-WindowStyle', 'Hidden', '-File', script, '-Parent', env.CLAUDE_PID ?? '0'],
  })
  // Called back, or let out a second time, while it was starting.
  if (mine !== start || token !== undefined) return void $.process.close({ token: child.token }).catch(() => undefined)
  token = child.token
  const paint = painter()
  const next = async (): Promise<void> => {
    if (mine !== start) return
    try {
      const line = told === undefined ? undefined : paint(told, tellings)
      if (line !== undefined) await $.process.send({ token: child.token, text: line })
    } catch (error) {
      // The window is gone, or he can't be drawn. The next message lets him out again.
      if (mine === start) token = undefined
      $.ui.log(`taskbar: ${String(error)}`, { to: 'debug' })
      return
    }
    $.clock.after(FRAME_MS, () => void next())
  }
  await next()
}

/** Calls him back, also from the windows that other sessions started. */
async function callBack($: EngineInterface): Promise<void> {
  const open = token
  token = undefined
  start += 1
  if (open !== undefined) await $.process.close({ token: open }).catch(() => undefined)
  await $.process.run(['powershell.exe', '-NoProfile', '-NonInteractive', '-Command', "try { [void][Threading.EventWaitHandle]::OpenExisting('Local\\BusyClawdTaskbarStop').Set() } catch {}"])
}

export async function keepTaskbar($: EngineInterface, which: Switch): Promise<void> {
  await update($, taskbar, () => which).catch(() => undefined)
  await $.store.set('taskbar', which).catch(() => undefined)
  void (which === 'on' ? letOut($) : callBack($)).catch(() => undefined)
}
export async function keepWalking($: EngineInterface, which: Switch): Promise<void> {
  picked.walk = which
  await update($, walking, () => which).catch(() => undefined)
  await $.store.set('walking', which).catch(() => undefined)
}
export async function keepPlace($: EngineInterface, which: TaskbarPlace): Promise<void> {
  picked.place = which
  await update($, taskbarPlace, () => which).catch(() => undefined)
  await $.store.set('taskbarPlace', which).catch(() => undefined)
}

/** Which it all is now, for his wardrobe. */
export async function taskbarNow($: EngineInterface): Promise<{ isOn: Switch; walk: Switch; place: TaskbarPlace }> {
  return {
    isOn: (await read($, taskbar)) ?? switchFrom(await $.store.get('taskbar').catch(() => undefined)),
    walk: (await read($, walking)) ?? switchFrom(await $.store.get('walking').catch(() => undefined)),
    place: (await read($, taskbarPlace)) ?? placeFrom(await $.store.get('taskbarPlace').catch(() => undefined)),
  }
}

/** Takes over what was last picked, in this session or another, and lets him out if he is to be out there. */
export async function lookAtTaskbar($: EngineInterface): Promise<void> {
  const which = switchFrom(await $.store.get('taskbar'))
  picked.walk = switchFrom(await $.store.get('walking'))
  picked.place = placeFrom(await $.store.get('taskbarPlace'))
  await update($, taskbar, () => which)
  await update($, walking, () => picked.walk)
  await update($, taskbarPlace, () => picked.place)
  if (which === 'on') void letOut($).catch(error => $.ui.log(`taskbar: ${String(error)}`, { to: 'debug' }))
}
