import { atom, read, update } from 'claude-code'
import type { EngineInterface, On, Register } from 'claude-code'

import type { Act, Cut, Doing, Mail, OwnWork, ScreenAct, Shell, Stage } from '../types'
import { actForTool, FOLLOWED, STARTS_AGENTS, TO_SESSION } from './acts'
import { ARRIVALS, nextArrival } from './arrivals'
import { columnsFor, ROWS } from './cells'
import { chosenHere, chosenNow, lookAtChoices } from './choices'
import { classicNow, comeOrGo, goFirst, keepClassic, lookAtClassic, visitNow } from './classic'
import { lookAfterReload, lookAgain, wornNow } from './closet'
import { companyNow, lookAtCompany } from './company'
import { DUCK, FRAME_MS, LINGER, LOOKS, nextLook, PAUSE_FOR } from './motion'
import { lookAtMovement, movementNow } from './movement'
import { LOWER, rowsFor } from './perch'
import { isTicked, pickPlace } from './repertoire'
import type { Chosen } from './repertoire'
import { COMPUTER, computerAt, HEIGHT, HELPER_WIDTH, isScreenAct, MOST_HELPERS, PER_COLUMN, PER_ROW, WIDTH } from './scenes'
import { lookAtMaterial } from './style'
import { feed, lookAtTaskbar } from './taskbar'
import { COMES, FROM_RIGHT, NO_PLACE, NOWHERE, READ_OUT, roomInClassic, roomInTerminal, STAYS_AWAY, styleHere, terminal, TYPE_IT } from './terminal'
import { maybeSilly, sillyFor } from './thoughts'
import { chooseAgain, hasUsage, hasWaited, isAtComputer, isOutdated, isTime, lookAtLast, lookAtUsage, spentNow, takeUp, waitsFor } from './usage'
import { hangWardrobe, openWardrobe } from './window'

const START: Doing = { act: 'idle', task: null, computer: 0, helpers: [], born: 0 }
const crew = atom({ plugin: 'busy-clawd', key: 'crew' } as const, START)
const FIRST: Stage = { take: 0, isOff: false }
const stage = atom({ plugin: 'busy-clawd', key: 'stage' } as const, FIRST)

/** Columns kept free at the message box's left end, where the app says `5 subagents working`. */
const WORDS = 30
/** How many helpers fit to his left without coming near those words. */
const roomFor = (floatColumns: number, gutter: number): number => {
  const messageBox = floatColumns - 2 * gutter - 3
  const free = messageBox - WORDS - WIDTH / PER_COLUMN - 2

  return Math.max(0, Math.min(MOST_HELPERS, Math.floor(free / (HELPER_WIDTH / PER_COLUMN))))
}

/** What the main conversation is doing; `team` only while it waits on its agents with nothing of its own to do. */
let main: Act = 'idle'
let isInTurn = false
/** Whether he has sat down to work yet in this response. Until then he thinks on his feet. */
let isAtDesk = false
/** Whether the next response only carries on after an agent reported back, rather than answering a new message. */
let isCarryingOn = false
/**
 * Whether the next one begins by itself: a loop or a reminder went off, or something that is being watched has news, and nobody
 * has written anything. He carries on then as well. `isUnasked` is the same for this one, and there is nothing to celebrate in it.
 */
let isByItself = false
let isUnasked = false
/** The agents and commands he started in such a response, by id. That one of them is done is no more than news either. */
const byTheWay = new Set<string>()
/** When the last response ended, and whether it was cut short. */
let endedAt = Number.NEGATIVE_INFINITY
let wasCutShort = false
/** Whether this response is over because someone said no to a permission. Claude Code says it ended like any other. */
let wasToldNo = false
/**
 * Whether the last one was answered with agents still at work, so that he has yet to celebrate it, once they are done as well.
 * Or there was news before he was up to do so, and he does it after that.
 */
let isOwed = false
/** How long that takes him from the end of a response, in milliseconds. */
const GETS_UP = LINGER * 100 + DUCK * FRAME_MS
/** How many responses ended because Claude wouldn't do what it was asked. He shakes his head at each, and then sits on as after an interruption. */
let refusals = 0
/** A new response this soon after the last one was already waiting to cut in, in milliseconds: nobody types that fast. */
const CUTS_IN = 2500
/** Whether a new message interrupts what he was doing, or follows an interruption he is still sitting at his desk after. */
const isInterrupting = (now: number): boolean => now - endedAt < (wasCutShort ? PAUSE_FOR * 100 : CUTS_IN)
const thinking = (): Act => (isAtDesk ? 'think' : 'ponder')
/** He sits down. If the computer he was to have has been unticked while he was on his feet, he has another. */
const sitDown = (): void => {
  if (!isAtDesk && !isTicked(COMPUTER, computerAt(computer), chosenHere())) computer = anotherComputer()
  isAtDesk = true
}
/** The last work he did himself, kept from one response to the next. Watching his agents isn't any. */
let task: OwnWork | null = START.task
let computer = START.computer
let born = START.born
/** Whether the last of his agents that ended was stopped. */
let wasStopped = false
/** The one he had for the last response. */
let before = START.computer
/** One of those that are ticked, and never the same as the last time if there is another. */
const anotherComputer = (): number => pickPlace(COMPUTER, chosenHere(), computerAt(before).id) ?? before
/** The main conversation's tools that are still running, as far as he knows, oldest first, and what it is writing or thinking meanwhile. */
const running = new Map<string, Act>()
let streaming: Act | undefined
/** What is left for him when something ends: a tool of his own first, then what he is writing, and only then his agents. */
const whatIsLeft = (): Act => {
  const tools = [...running.values()]

  return tools.findLast(act => act !== 'team') ?? streaming ?? tools.at(-1) ?? (isInTurn ? thinking() : working.size > 0 ? 'team' : 'idle')
}
/** The agents now working, and the number each was given, which it keeps if it is woken again. */
const working = new Set<string>()
const numbers = new Map<string, number>()
/**
 * Which agent started each of them, if it wasn't Claude himself, and the one each of those sits with: a tiny one on the
 * laptop of its mini. Nobody has to look that up until one of them is known to start agents: those are the `starters`.
 * `unplaced` are agents that only just began, for as long as it takes to look.
 */
const parents = new Map<string, string | undefined>()
const sitsWith = new Map<string, string>()
const starters = new Set<string>()
const unplaced = new Set<string>()
/** Whether an agent at work has a mini of its own. */
const hasMini = (id: string): boolean => working.has(id) && !sitsWith.has(id) && !unplaced.has(id)
/** The nearest of those it comes from that has a mini, if any is still at work. */
const hostOf = (id: string): string | undefined => {
  const been = new Set([id])
  for (let from = parents.get(id); from !== undefined && !been.has(from); from = parents.get(from)) {
    if (hasMini(from)) return from
    been.add(from)
  }
  return undefined
}
/** Gives an agent its place: with the mini of the one that started it, or else a mini of its own. */
const seat = (id: string): void => {
  const host = hostOf(id)
  if (host !== undefined) return void sitsWith.set(id, host)
  // Its look goes by who else is there, so it isn't one of them yet.
  giveLook(numberOf(id))
  sitsWith.delete(id)
}
/** Which of the five looks each agent goes by, by its number, and those whose helper may still be there though they have no work. */
const looks = new Map<number, number>()
const lingering = new Map<number, Timer>()
/** About how long a helper takes to leave: one that is done, one whose work came to nothing, and one that only came for a message. In milliseconds. */
const LEAVES = 1700
const GIVES_OUT = 3200
const VISITS = 6000
/** Gives an agent the look it had, or else the first that nobody there has. It keeps it for as long as it is there. */
const giveLook = (number: number): void => {
  const atWork = [...working].filter(hasMini).map(id => numbers.get(id) ?? 0)
  const had = looks.get(number)
  if (had !== undefined && (atWork.includes(number) || lingering.has(number))) return
  const looksOf = (all: readonly number[]): number[] => all.map(other => looks.get(other) ?? 0)
  // The latest last, and those that are long gone are forgotten.
  looks.delete(number)
  looks.set(number, nextLook(looksOf(atWork), looksOf([...lingering.keys()].filter(other => !atWork.includes(other))), had))
  const gone = [...looks.keys()].filter(other => other !== number && !lingering.has(other) && !atWork.includes(other))
  gone.slice(0, Math.max(0, gone.length - REMEMBERED)).forEach(other => looks.delete(other))
}
const stopLingering = (number: number): void => {
  lingering.get(number)?.cancel()
  lingering.delete(number)
}
/** Its helper is still there for a while, and so its look is taken. Only the last few can matter. */
function linger($: EngineInterface, number: number, ms: number): void {
  stopLingering(number)
  lingering.set(number, $.clock.after(ms, () => lingering.delete(number)))
  if (lingering.size > LOOKS) stopLingering([...lingering.keys()][0] ?? number)
}
/** How many starts and ends of each were heard. */
const heard = new Map<string, number>()
const hears = (id: string): void => void heard.set(id, (heard.get(id) ?? 0) + 1)
/** The latest of them that didn't finish, by number, and how each ended. The older ones are long out of sight. */
const cut = new Map<number, Cut>()
const REMEMBERED = 24
const HOW_CUT: Readonly<Record<string, Cut>> = { error: 'failed', refusal: 'failed', failed: 'failed', aborted: 'stopped', killed: 'stopped' }

/** The latest messages, and how many of them are kept. */
let mail: readonly Mail[] = []
const KEPT = 8
/** How many messages are on their way out, and the agents that began to work meanwhile: one of them may bring back a mini that only comes with it. */
let sending = 0
const woken = new Set<string>()
/** Whether the next response answers a letter from another session. */
let isByLetter = false
/**
 * What Claude Code puts around a message that another session's Claude wrote. A note from an agent of his own comes in the
 * same way but for this first word, which is all that is looked at.
 */
const LETTER = /^[^<]*<cross-session-message\b/
/** What `TO_SESSION` says at the end of its answer when the message didn't get there. */
const NOT_THERE = /\(delivery: undelivered\b/

/** Set while a wait goes on: for a failed request to go through after all, or to be sure that something has arrived. */
type Timer = ReturnType<EngineInterface['clock']['after']>
let failing: Timer | undefined
let arriving: Timer | undefined
/** Whether a request of his is out, whether he can't get through with it, and what Claude Code said ended the response. */
let isAsking = false
let isStuck = false
let failure: string | undefined
/** One failed try is often put right by the next, so he only minds a second in a row, or when nothing has arrived this much later. */
const HICCUP = 8000
/** A new try and an answer look the same as they start, but a try that failed is reported within this time. */
const REPORTED = 500
/** Whether his account was out of usage, as far as he heard, and nothing has shown since that there is some again. */
let isUnsure = false
/** The compactions of his own conversation now going on, and whether the last one worked. */
const compactions = new Set<object>()
let isCompacted: boolean | undefined

/** His commands still running in the background, by id, and how the last of them went once none is. */
const shells = new Set<string>()
let shell: Shell | undefined
/** Those that an agent left running. They are the agent's own: the note that says how one went goes to it, and never comes by here. */
const theirs = new Set<string>()
/** Forgets a command that never said it was over, this long after it was last known to be running. */
let forgetting: Timer | undefined
const SURE_FOR = 2 * 60 * 60_000
/** How long the note about one that is no longer listed may take, in milliseconds. */
const NOTED = 10_000
/**
 * What Claude Code notes when something in the background ends: its id and its status are all that is read, and they
 * come before anything that anyone wrote.
 */
const ENDED = /<task-id>([\w-]+)<\/task-id>(?:\s*<([\w-]+)>[^<]*<\/\2>)*?\s*<status>(\w+)<\/status>/g
/** The top of a note that only has news of something that goes on, such as a new line from a watch: there is no status in it. */
const NEWS = /<task-id>[\w-]+<\/task-id>(?:\s*<(?!status\b)([\w-]+)>[^<]*<\/\1>)*?\s*<summary>/

/**
 * The app takes his drawing away when it is too slow to load or to answer, such as on a very busy computer, and leaves an
 * error in its place. He steps out instead, and comes back after this long, in milliseconds: longer each time it goes wrong
 * again, up to the last of these. After so many times in a row he waits for the next message.
 */
const COMES_BACK = [1500, 4000, 10_000, 30_000, 60_000] as const
const MOST_FALLS = 15
/** After this long without any trouble, the next time counts as the first again. */
const WELL = 3 * 60_000
let falls = 0
let fellAt = Number.NEGATIVE_INFINITY
let comingBack: Timer | undefined
/** Whether he is away until then. More than one window may say that he failed, all at once. */
let isAway = false
const nameOf = ({ take }: Stage): string => `clawd-${take}`

/** What he was last told to do, and which silly thing he is to do in this think, if any and if it lasts. */
let last: Act = 'idle'
let silly: number | undefined
/** The working word Claude Code shows in a terminal just now, such as `Juggling`. The desktop app has none, so there nobody looks. */
let word: string | undefined
/** Now and then a think is a silly one. In a terminal its working word says which, if it goes with one, and otherwise it is any of them. */
const muse = (act: Act): void => {
  if (act !== last) silly = act === 'think' || act === 'ponder' ? maybeSilly(act, word, chosenHere()) : undefined
  last = act
}
/** Before any agent has started, he is still writing out what they should do. */
const actNow = (): Act => {
  if (compactions.size > 0) return 'compact'
  if (spentNow() !== undefined && working.size === 0) return 'spent'
  if (isStuck) return 'stuck'

  return main === 'team' && working.size === 0 ? 'reply' : main
}
/** Which copy of him this is. Loaded afresh there is a new one, while the last is still in the middle of what it went round. */
let copy = 0
const now = (): Doing => ({
  act: actNow(),
  task,
  computer,
  helpers: [...working].filter(id => hasMini(id) && !woken.has(id)).map(numberOf),
  born,
  ...(cut.size > 0 && { cut: [...cut].map(([id, how]) => ({ id, how })) }),
  ...(shell !== undefined && { shell }),
  ...(isCompacted !== undefined && { isCompacted }),
  ...(mail.length > 0 && { mail }),
  ...(looks.size > 0 && { looks: [...looks].map(([id, look]) => ({ id, look })) }),
  ...(refusals > 0 && { refusals }),
  ...(silly !== undefined && { silly }),
  ...(spentNow() !== undefined && { spent: spentNow() }),
  ...(copy > 0 && { copy }),
  ...(sitsWith.size > 0 && { tiny: [...sitsWith].map(([id, host]) => ({ id: numberOf(id), of: numberOf(host) })) }),
})
/** Tells him what is going on. It is never waited on, so it can't hold up a reply, a tool or an agent. */
let told = ''
let retelling: Timer | undefined
/** What he was last told. `/clear` takes it out of `$.state`, and he is drawn again before anything new is there. */
let latest = START
function tell($: EngineInterface): void {
  if (terminal.isClassic) void comeOrGo($, isInTurn || working.size > 0 || compactions.size > 0, wasCutShort || wasStopped).catch(() => undefined)
  const act = actNow()
  if (isScreenAct(act)) {
    if (act !== 'team' && act !== 'stuck') task = act
    sitDown()
  } else if (act === 'lost') sitDown()
  else if (act === 'spent') {
    // Wherever he was he falls asleep, and the next message finds him somewhere else.
    if (isAtDesk) isAtComputer()
    isAtDesk = false
  }
  muse(act)
  const doing = now()
  const news = JSON.stringify(doing)
  if (news === told) return
  told = news
  latest = doing
  // Read as it is written, so whichever write lands last holds the latest. Once there is a newer copy, all that this one still
  // knows better is what Claude is writing.
  const tellNow = (was: Doing): Doing => ((was.copy ?? 0) <= copy ? now() : streaming === undefined ? was : { ...was, act: actNow(), task })
  void update($, crew, tellNow).catch(() => {
    told = ''
    // Once for all that was missed, or each of them would go on trying by itself for as long as it can't be written.
    retelling?.cancel()
    retelling = $.clock.after(1000, () => tell($))
  })
}
/**
 * Each response has a word of its own, which may only be known once he has begun to think. He does nothing silly for a while
 * then, so there is time to change it. He is told in a moment, as nothing can be while something is being drawn.
 */
function hearWord($: EngineInterface, now: string): void {
  if (now === word) return
  word = now
  if (silly === undefined) return
  silly = sillyFor(last, word, chosenHere())
  $.clock.after(1, () => tell($))
}
function show($: EngineInterface, act: Act | undefined): void {
  if (act === undefined) return
  main = act
  tell($)
}

const numberOf = (id: string): number => {
  const number = numbers.get(id) ?? born++
  numbers.set(id, number)

  return number
}
const join = (id: string): void => {
  const number = numberOf(id)
  if (sending > 0 && !working.has(id)) woken.add(id)
  if (starters.size === 0) parents.set(id, parents.get(id))
  if (!parents.has(id)) unplaced.add(id)
  else if (!working.has(id)) seat(id)
  working.add(id)
  stopLingering(number)
  cut.delete(numbers.get(id) ?? -1)
  // With anyone working for him he is at his desk, whatever he was doing when they started.
  sitDown()
  if (!isInTurn || (running.size > 0 && whatIsLeft() === 'team')) main = 'team'
  else if (main === 'ponder') main = 'think'
}
const leave = ($: EngineInterface, id: string, how?: Cut): void => {
  const isMini = hasMini(id)
  if (!working.delete(id)) return
  if (isMini) linger($, numbers.get(id) ?? 0, how === undefined ? LEAVES : GIVES_OUT)
  sitsWith.delete(id)
  unplaced.delete(id)
  // Those that sat with it and are still at work find another place.
  ;[...sitsWith].filter(([, host]) => host === id).forEach(([other]) => seat(other))
  if (how !== undefined) cut.set(numbers.get(id) ?? 0, how)
  wasStopped = how === 'stopped'
  if (cut.size > REMEMBERED) cut.delete([...cut.keys()][0] ?? 0)
  if (working.size > 0 || main !== 'team') return
  const isAllWell = isOwed && how === undefined && compactions.size === 0
  isOwed &&= isInTurn
  main = isInTurn ? thinking() : isAllWell ? 'done' : isUnasked || (how === 'stopped' && wasCutShort) ? 'pause' : 'idle'
}
/** Looks up who started an agent, and gives it its place. It takes no time to speak of, and nothing waits for it. */
async function place($: EngineInterface, id: string): Promise<void> {
  const agents = await $.agent.list().catch(() => [])
  agents.forEach(one => parents.set(one.id, one.parentId))
  // One that isn't there is taken to be Claude's own.
  if (!parents.has(id)) parents.set(id, undefined)
  if (unplaced.has(id)) seat(id)
  unplaced.delete(id)
  tell($)
}
/** Checks the count against the session's own list, for an agent that ended without a word or was already running. */
async function recount($: EngineInterface): Promise<void> {
  const before = new Map(heard)
  const agents = await $.agent.list()
  agents.forEach(({ id, parentId }) => parents.set(id, parentId))
  for (const { id, status, taskStatus } of agents) {
    // What was heard of it since is newer than the list, and an end that was heard is an end, whatever is listed.
    if (heard.get(id) !== before.get(id)) continue
    // One that waits, such as for an agent of its own, is still in the middle of its turn. Or that is over, and it only
    // waits for something it left running, such as a server.
    if (status === 'running' || (status === 'waiting' && taskStatus !== 'completed')) {
      if (heard.has(id)) continue
      // It may be in the middle of starting one.
      starters.add(id)
      join(id)
    } else if (status !== 'pending') leave($, id, HOW_CUT[status])
  }
  tell($)
}

/** Another conversation has taken this one's place: nothing of the last one goes on, but for agents that are on its list as well. */
function startOver($: EngineInterface): void {
  running.clear()
  working.clear()
  ;[parents, sitsWith, starters, unplaced].forEach(all => all.clear())
  ;[...lingering.keys()].forEach(stopLingering)
  heard.clear()
  byTheWay.clear()
  cut.clear()
  compactions.clear()
  stopWaiting()
  streaming = failure = undefined
  isUnsure = isInTurn = isAtDesk = isStuck = isAsking = isCarryingOn = isByItself = isUnasked = isByLetter = wasCutShort = wasToldNo = isOwed = false
  main = 'idle'
  // What was told is kept with the last conversation.
  told = ''
  if (hasArrived) void settleIn($).catch(() => undefined)
  void comeBack($).catch(() => undefined)
  void lookAgain($).catch(() => undefined)
  void lookAtCompany($).catch(() => undefined)
  void lookAtMovement($).catch(() => undefined)
  void lookAtClassic($).catch(() => undefined)
  if (terminal.isHere) void lookAtMaterial($).catch(() => undefined)
  void lookAtChoices($).catch(() => undefined)
  void recount($).catch(() => tell($))
  // Another conversation has no more usage than the last had. But there may be some again since then.
  if (spentNow() !== undefined) void checkUsage($).catch(() => undefined)
}

/** A message has gone out or come in. He sits down to it, and from then on he thinks at his desk. */
function post($: EngineInterface, way: Mail['way'], to?: number): void {
  if (isInTurn) {
    mail = [...mail, { id: (mail.at(-1)?.id ?? 0) + 1, way, ...(to !== undefined && { to }) }].slice(-KEPT)
    sitDown()
    if (main === 'ponder') main = 'think'
  }
  tell($)
}
/** A message of his went through: to one of his own agents or, if none goes by that id or name, to another session. Without `to` it didn't. */
async function sent($: EngineInterface, to?: string): Promise<void> {
  const agents = to === undefined ? [] : await $.agent.list().catch(() => [])
  const whom = agents.find(({ id }) => id === to) ?? agents.findLast(({ name }) => name === to)
  agents.forEach(({ id, parentId }) => parents.set(id, parentId))
  // For an agent of an agent it goes to the mini that one sits with.
  const host = whom && (hasMini(whom.id) ? undefined : (sitsWith.get(whom.id) ?? hostOf(whom.id)))
  const mine = agents.find(({ id }) => id === host) ?? whom
  sending -= 1
  if (sending === 0) woken.clear()
  if (to === undefined) return tell($)
  const number = mine && numberOf(mine.id)
  // One that has no work comes back for a moment, to read it.
  if (number !== undefined && !working.has(mine?.id ?? '')) {
    giveLook(number)
    linger($, number, VISITS)
  }
  post($, 'out', number)
}

/** Nothing more to wait for: something has arrived, or the response is over. */
const stopWaiting = (): void => {
  failing?.cancel()
  arriving?.cancel()
  failing = arriving = undefined
}
/** He can't get through. He sits down to it, and from then on he thinks at his desk. */
function getStuck($: EngineInterface): void {
  stopWaiting()
  isStuck = true
  if (main === 'ponder') main = 'think'
  tell($)
}
/** A request of his has failed, and Claude Code is going to try again. */
function tryAgain($: EngineInterface): void {
  arriving?.cancel()
  arriving = undefined
  if (failing !== undefined) getStuck($)
  else if (!isStuck) failing = $.clock.after(HICCUP, () => getStuck($))
}
/** Something has arrived, so he can get through and there is usage left. */
function getThrough($: EngineInterface): void {
  stopWaiting()
  isUnsure = false
  if (!isStuck && spentNow() === undefined) return
  isStuck = false
  hasUsage()
  tell($)
}
/** Whether two more could stand beside him for a while: nobody else does, nor the little terminal. In a terminal nobody could make out what they drink. */
const isRoomForTwo = (): boolean => !terminal.isHere && working.size === 0 && shells.size === 0
/** Sees whether there is any usage, and tells him if that is news. */
async function checkUsage($: EngineInterface): Promise<void> {
  if (await lookAtUsage($, () => isInTurn, isRoomForTwo())) {
    // Whatever the last response left him with is long over once he is up again.
    if (!isInTurn && working.size === 0) main = 'idle'
    tell($)
  }
  await waitForUsage($)
}
/** What he does out of usage isn't what he should do any more. */
async function changeOver($: EngineInterface): Promise<void> {
  if (await chooseAgain($, isRoomForTwo())) tell($)
}
/** Until there is usage again he looks at the clock now and then, and once it is time he only gets up if there really is some. */
let waking: Timer | undefined
async function waitForUsage($: EngineInterface): Promise<void> {
  const wait = await waitsFor($)
  waking?.cancel()
  waking =
    wait === undefined
      ? undefined
      : $.clock.after(wait, () => {
          hasWaited(wait)
          void lookAtTime($).catch(() => undefined)
        })
}
async function lookAtTime($: EngineInterface): Promise<void> {
  if (await isTime($)) await checkUsage($).catch(() => waitForUsage($))
  else await waitForUsage($)
}

/** A command of his is known to be running in the background. */
function leaveRunning($: EngineInterface, ids: readonly string[]): void {
  ids.forEach(id => shells.add(id))
  forgetting?.cancel()
  forgetting = undefined
  if (shells.size === 0) return
  shell = 'running'
  forgetting = $.clock.after(SURE_FOR, () => {
    ;[...shells].forEach(id => end($, id, 'stopped'))
  })
  tell($)
}
/** One of them is over. Only the last one shows how it went. */
function end($: EngineInterface, id: string, how: Shell): void {
  if (!shells.delete(id) || shells.size > 0) return
  forgetting?.cancel()
  forgetting = undefined
  shell = how
  tell($)
}

/** Puts him back, in a new frame. */
async function comeBack($: EngineInterface): Promise<void> {
  comingBack?.cancel()
  comingBack = undefined
  isAway = false
  if (!(await read($, stage)).isOff) return
  await update($, stage, ({ take }) => ({ take: take + 1, isOff: false }))
}
/** Takes him out of the picture, and brings him back in a while. */
async function stepOut($: EngineInterface): Promise<void> {
  isAway = true
  const at = await $.clock.now()
  if (at - fellAt > WELL) falls = 0
  fellAt = at
  const wait = falls < MOST_FALLS ? (COMES_BACK[falls] ?? COMES_BACK[4]) : undefined
  falls += 1
  comingBack?.cancel()
  comingBack = wait === undefined ? undefined : $.clock.after(wait, () => void comeBack($).catch(() => undefined))
  await update($, stage, ({ take }) => ({ take, isOff: true }))
}

/**
 * Whether he has turned up since this process started. The engine keeps it while he is reloaded, but forgets it when another
 * conversation takes this one's place, so he knows it himself as well, and tells it again then.
 */
const isHere = atom({ plugin: 'busy-clawd', key: 'isHere' } as const, false)
let hasArrived = false
async function settleIn($: EngineInterface): Promise<void> {
  hasArrived = true
  await update($, isHere, () => true)
}
/** The `id` of the way he turned up last, in any session, kept so that the next is another. He never waits for it. */
const LAST_ARRIVAL = 'arrival'
let lastArrival: unknown
/** For how long after he is first drawn, in milliseconds, drawing him afresh still has him arrive. */
const ARRIVES_FOR = 2000
/** Its place in the list, and `null` if he is simply to be there. */
let arrival: number | null | undefined
/** How he is to turn up, if he hasn't yet. */
async function arrives($: EngineInterface, chosen: Chosen): Promise<number | undefined> {
  // Loaded afresh he only has that to go by, and `/clear` takes it.
  if (await read($, isHere)) hasArrived = true
  if (hasArrived) return undefined
  if (arrival === undefined) {
    arrival = nextArrival(lastArrival, chosen) ?? null
    if (arrival !== null) void $.store.set(LAST_ARRIVAL, ARRIVALS[arrival]?.id).catch(() => undefined)
    // What was drawn is kept and shown again, so it is drawn once more without this.
    $.clock.after(ARRIVES_FOR, () => void settleIn($).catch(() => undefined))
  }

  return arrival ?? undefined
}

/** `/clawd`, which opens his wardrobe at once, whatever Claude is doing. He gets by without it, if it can't be had: someone may have a command of their own by that name. */
let hasCommand = false
async function addCommand($: EngineInterface): Promise<void> {
  await $.command.register({ name: 'clawd', description: 'Open Clawd’s wardrobe', immediate: true })
  hasCommand = true
}

/** Whether what is on the screen is read out loud, where a drawing would only be in the way. */
async function isReadOut($: EngineInterface): Promise<boolean> {
  const { isScreenReader } = await $.session.info().catch(() => ({ isScreenReader: false }))

  return isScreenReader === true
}
/** What `/clawd` answers in the classic layout. Nothing, if it is to open his wardrobe: that is of no use where he never comes. */
async function answerInClassic($: EngineInterface, typed: string): Promise<string | undefined> {
  if (await isReadOut($)) return READ_OUT
  const word = typed.trim().toLowerCase()
  if (word === 'on' || word === 'off') await keepClassic($, word)

  return word === 'on' ? COMES : word === 'off' ? STAYS_AWAY : (await classicNow($)) === 'on' ? undefined : NO_PLACE
}

/** A narrow terminal opens nothing that wasn't typed for, so there he says what to type. */
async function answerRightClick($: EngineInterface): Promise<void> {
  if (!(await openWardrobe($)) && terminal.isHere) $.ui.toast(TYPE_IT)
}

/**
 * Comes just before the end of a response that was interrupted, and says how. Claude Code only knows it from 2.1.335 on, and
 * before that a mod that asks for it as it loads isn't loaded at all. So it is asked for later, which an older one turns down.
 */
const hearInterruptions = (on: On): void => {
  on('classic.Interrupt', ($, e, next) => {
    if (e.agent_id === undefined && e.reason === 'permission_denied') wasToldNo = true

    return next(e)
  })
}

// No theme is set, so every color, panel and font stays the app's own.
export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    try {
      hearInterruptions(on)
    } catch {
      // An older one, where he can't tell a no from an answer.
    }
    terminal.isHere = e.surface === 'terminal'
    // Waited for, or `/clawd` as the first thing anyone types would go to Claude.
    await addCommand($).catch(() => undefined)
    // First of all, as he may be drawn any moment now.
    void $.store.get(LAST_ARRIVAL).then(last => { lastArrival = last }).catch(() => undefined)
    void lookAtLast($).catch(() => undefined)
    // After a reload he picks up where he was, but counts his helpers afresh.
    const last = await read($, crew)
    if (last !== START) copy = (last.copy ?? 0) + 1
    computer = before = last.computer
    mail = last.mail ?? []
    refusals = Math.max(refusals, last.refusals ?? 0)
    // What an older version left there may still be the bars, which are no work of his.
    task ??= (last.task as ScreenAct | null) === 'team' ? null : last.task
    born = Math.max(born, last.born)
    await recount($).catch(() => undefined)
    if (last.spent !== undefined) takeUp(last.spent)
    // Nothing is left waiting to bring him back after a reload.
    await comeBack($).catch(() => undefined)
    // Neither is waited for: the store may be slow, and the first message waits until this is over.
    void lookAfterReload($).catch(() => undefined)
    void lookAtCompany($).catch(() => undefined)
    void lookAtMovement($).catch(() => undefined)
    void lookAtClassic($).catch(() => undefined)
    if (terminal.isHere) void lookAtMaterial($).catch(() => undefined)
    void lookAtChoices($).catch(() => undefined)
    void lookAtTaskbar($).catch(() => undefined)
    // Whatever he was in the middle of then, such as waiting to get through, is over or will soon be heard of again.
    tell($)
    // Out of usage he is still asleep, but there may be some by now.
    if (spentNow() !== undefined) void checkUsage($).catch(() => waitForUsage($)).catch(() => undefined)

    return next(e)
  })

  // `/clear`, `/resume`, a rewind and the like put another conversation in this one's place, and nothing says that it starts.
  on('session.load', async ($, e, next) => {
    const done = await next(e)
    if (done.skip === undefined) startOver($)

    return done
  })

  // Comes just before the response it starts. Only who sent it matters here, not what it says.
  on('prompt.submit', async ($, e, next) => {
    const isReport = e.origin.kind === 'task-notification'
    // Out of usage, or with the conversation being compacted, he has no hands free for a letter.
    const isFromSession = e.origin.kind === 'peer-send-message' || (e.origin.kind === 'peer' && LETTER.test(e.text))
    const isLetter = isFromSession && spentNow() === undefined && compactions.size === 0
    const over = isReport ? [...e.text.matchAll(ENDED)] : []
    // A session that begins with something scheduled was only opened for it, so there it is as good as a message.
    const isNews = !isReport
      ? e.origin.kind === 'scheduled-trigger' && endedAt > Number.NEGATIVE_INFINITY
      : over.length > 0
        ? over.every(([, id = '']) => byTheWay.has(id))
        : NEWS.test(e.text)
    // A note from an agent of his own is still the same job, however it was handed in.
    if (e.turnId === undefined) [isCarryingOn, isByItself, isByLetter] = [isReport || isNews || (e.origin.kind === 'peer' && !isFromSession), isNews, isLetter]
    // Somebody has written in the middle of it, or something has ended, and Claude answers that as well.
    else if (!isNews) isUnasked = false
    for (const [, id = '', , status = ''] of over) {
      byTheWay.delete(id)
      end($, id, status === 'completed' || status === 'failed' ? status : 'stopped')
    }
    if (!isLetter || e.turnId === undefined) return next(e)
    const done = await next(e)
    if (done.drop === undefined) post($, 'in')

    return done
  })

  // Only the main conversation's own, and only once it has gone through. Nothing here is waited on before it goes, or after.
  on('session.send', async ($, e, next) => {
    if (e.agentId !== undefined || e.origin.kind !== 'model') return next(e)
    sending += 1
    let isSent = false
    try {
      const done = await next(e)
      isSent = done.isDelivered
      return done
    } finally {
      void sent($, isSent ? e.to : undefined)
    }
  })

  // Claude Code keeps an empty row for every request that failed and is about to be tried again. No other row comes here.
  on('session.append', { door: 'notice', message: { name: 'api_error' } }, ($, e, next) => {
    if (e.agentId === undefined && isAsking) tryAgain($)

    return next(e)
  })

  // Goes round every compaction, which may well fail, be cancelled or have nothing to do. What it goes over is passed on
  // unread. A `precompute` only prepares a summary while he carries on with something else, so it is left out.
  on('session.compact', { trigger: ['manual', 'auto', 'plugin'] }, async ($, e, next) => {
    if (e.agentId !== undefined) return next(e)
    const mine = {}
    compactions.add(mine)
    isCompacted = false
    // Whatever the last response left him with is over by now, so that he doesn't celebrate it again afterwards.
    if (!isInTurn && main !== 'team') main = 'idle'
    tell($)

    try {
      const done = await next(e)
      isCompacted = done.skip === undefined
      return done
    } finally {
      compactions.delete(mine)
      tell($)
    }
  })

  // Says what kind of error ended a response, just before it is over.
  on('classic.StopFailure', ($, e, next) => {
    if (e.agent_id === undefined) failure = e.error

    return next(e)
  })

  // Lists what still runs in the background at the end of a response, in case one was missed, or ended without a word.
  on('classic.Stop', ($, e, next) => {
    if (e.background_tasks !== undefined) {
      const listed = e.background_tasks.filter(({ type, status }) => type === 'shell' && (status === 'running' || status === 'pending')).map(({ id }) => id)
      theirs.forEach(id => listed.includes(id) || theirs.delete(id))
      const still = listed.filter(id => !theirs.has(id))
      // The note that says how one ended may only come after this.
      const gone = [...shells].filter(id => !still.includes(id))
      if (gone.length > 0) $.clock.after(NOTED, () => gone.forEach(id => end($, id, 'stopped')))
      leaveRunning($, still)
    }

    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      running.clear()
      streaming = undefined
      isInTurn = true
      isUnasked = isByItself
      isOwed &&= isUnasked
      wasStopped = wasToldNo = false
      // Written whatever was told before: his old copy may have written since, if he was reloaded.
      told = ''
      stopWaiting()
      isStuck = false
      failure = undefined
      compactions.clear()
      // The next message wakes him, but an agent reporting back doesn't: not before Claude has answered it.
      if (!isCarryingOn) {
        isUnsure ||= spentNow() !== undefined
        hasUsage()
      }
      const hasLetter = isByLetter
      isByLetter = isByItself = false
      if (isUnasked && main === 'done' && (await $.clock.now()) - endedAt < GETS_UP) isOwed = true
      // One computer for the whole response, and never the one he had last. But he stays at his desk while anyone is
      // working for him, new message or not, when an agent reports back, and when he is interrupted there: it is still the
      // same job. With no message to think about on his feet he sits down at once, unless he is out of usage and asleep.
      if (working.size > 0 || (isUnasked && spentNow() === undefined)) sitDown()
      else if (!isCarryingOn && !(isAtDesk && isInterrupting(await $.clock.now()))) {
        isAtDesk = false
        before = computer
        computer = anotherComputer()
      }
      isCarryingOn = false
      if (comingBack === undefined) void comeBack($).catch(() => undefined)
      // Someone may have picked something else for him in another session.
      void lookAgain($).catch(() => undefined)
      void lookAtCompany($).catch(() => undefined)
      void lookAtMovement($).catch(() => undefined)
      void lookAtClassic($).catch(() => undefined)
      if (terminal.isHere) void lookAtMaterial($).catch(() => undefined)
      void lookAtChoices($).catch(() => undefined)
      main = thinking()
      // A letter he reads at that computer, rather than think about it on his feet.
      if (hasLetter) post($, 'in')
      else tell($)
      void recount($).catch(() => undefined)
    } else {
      hears(e.agentId)
      join(e.agentId)
      if (unplaced.has(e.agentId)) void place($, e.agentId)
      else tell($)
    }

    return next(e)
  })

  // Watches the kind of each piece as it streams, never its words, and passes every piece on unchanged.
  on('turn.step', async function* ($, e, next) {
    const isHis = e.agentId === undefined
    // Known already, unless he was reloaded partway through a response.
    if (isHis) {
      isInTurn = isAsking = true
      // Every tool Claude called has answered by now, or it couldn't go on.
      running.clear()
      streaming = undefined
      show($, whatIsLeft())
    }
    try {
      for await (const piece of next(e)) {
        if (isHis && isInTurn) {
          if (piece.kind !== 'engine') getThrough($)
          else if (isStuck || spentNow() !== undefined || isUnsure || failing !== undefined) arriving ??= $.clock.after(REPORTED, () => getThrough($))
          const act = piece.kind === 'thinking' ? thinking() : piece.kind === 'text' ? 'reply' : piece.kind === 'tool' ? actForTool(piece.name) : undefined
          if (act !== undefined) {
            // Calling an agent starts with writing out what it should do, whoever else is at work already.
            streaming = act === 'team' ? 'reply' : act
            show($, streaming)
            // One he doesn't follow counts as running until Claude goes on, in case it takes longer than the others.
            if (piece.kind === 'tool' && /^(Web|mcp__)/.test(piece.name) && !FOLLOWED.test(piece.name)) running.set(piece.id, act)
          }
        }
        yield piece
      }
    } finally {
      if (isHis) {
        streaming = undefined
        isAsking = false
        stopWaiting()
        // A tool can start before he has finished writing, and then it is all that is left.
        if (running.size > 0) show($, whatIsLeft())
      }
    }
  })

  on('tool.call', { tool: FOLLOWED }, async ($, e, next) => {
    const doing = e.agentId === undefined ? actForTool(e.tool) : undefined
    // From now on it matters who starts an agent.
    if (e.agentId !== undefined && STARTS_AGENTS.test(e.tool)) starters.add(e.agentId)

    if (doing === undefined) {
      const done = await next(e)
      const { backgroundTaskId } = Object(done.result) as { [key: string]: unknown }
      if (typeof backgroundTaskId === 'string') theirs.add(backgroundTaskId)

      return done
    }
    running.set(e.tool_use_id, doing)
    // Waiting on an agent never comes before something he is doing himself.
    show($, doing === 'team' ? whatIsLeft() : doing)

    try {
      const done = await next(e)
      // All that is looked at in what a tool answers: whether it is still running in the background, by which id, or was stopped there.
      const { backgroundTaskId, backgroundEndsWithFinalResponse, task_id, agentId, taskId } = Object(done.result) as { [key: string]: unknown }
      if (isUnasked) [backgroundTaskId, agentId, taskId].forEach(id => typeof id === 'string' && byTheWay.add(id))
      if (typeof backgroundTaskId === 'string' && backgroundEndsWithFinalResponse !== true) leaveRunning($, [backgroundTaskId])
      if (e.tool === 'TaskStop' && typeof task_id === 'string') end($, task_id, 'stopped')
      if (e.tool === TO_SESSION && done.deny === undefined && done.isError !== true && !NOT_THERE.test(done.text ?? '')) post($, 'out')

      return done
    } finally {
      // One that only ends after its response was stopped changes nothing any more.
      if (running.delete(e.tool_use_id)) show($, whatIsLeft())
    }
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      running.clear()
      streaming = undefined
      isInTurn = false
      told = ''
      stopWaiting()
      compactions.clear()
      const isLost = e.reason === 'error' && (isStuck || failure === 'overloaded' || failure === 'server_error')
      wasCutShort = e.reason !== 'answer' || wasToldNo
      const isAllWell = !wasCutShort && (!isUnasked || isOwed)
      isOwed = working.size > 0 && isAllWell
      if (e.reason === 'refusal') refusals += 1
      isStuck = false
      // With agents still at work he stays to keep an eye on them. After mere news he sits on for a while, as there may be more.
      show($, working.size > 0 ? 'team' : isAllWell ? 'done' : isLost ? 'lost' : isAtDesk ? 'pause' : 'idle')
      endedAt = await $.clock.now()
      // Woken for a message that was stopped before anything came of it, he goes back to sleep if there still is none.
      // Until something gets through that also goes for the next, which may begin before he has had time to look.
      isUnsure = wasCutShort && (isUnsure || failure === 'rate_limit' || failure === 'billing_error')
      if (isUnsure) void checkUsage($).catch(() => undefined)
      void recount($).catch(() => undefined)
    } else {
      hears(e.agentId)
      leave($, e.agentId, HOW_CUT[e.reason])
      tell($)
    }

    return next(e)
  })

  hangWardrobe(on)

  // What the classic layout drew last stays in the terminal, so there he goes first.
  on('command.run', { command: ['exit', 'quit', 'tui'] }, ($, e, next) => (terminal.isClassic ? goFirst($, () => next(e)) : next(e)))

  // Comes from his own drawing, on a right-click on him, and only ever says this one thing.
  on('ui.message', ($, e, next) => {
    if (JSON.stringify(e.data) === '{"wardrobe":true}') void answerRightClick($).catch(() => undefined)

    return next(e)
  })

  // The same for whoever would rather type, or whose terminal keeps right-clicks to itself.
  on('command.run', { command: 'clawd' }, async ($, e, next) => {
    if (!hasCommand) return next(e)
    const text = terminal.isHere && !e.presentation.isFullscreen ? await answerInClassic($, e.args) : undefined
    if (text !== undefined) return { text, isTextDisplayOnly: true }
    const isOpen = await openWardrobe($).catch(() => false)

    return isOpen ? {} : { text: NOWHERE, isTextDisplayOnly: true }
  })

  // Only the word is looked at, and Claude Code draws its line just as it would.
  on('ui.render', { component: 'Spinner', surface: 'terminal' }, ($, e, next) => {
    hearWord($, e.props.word)

    return next(e)
  })

  // Only says that a drawing of his failed. The app then draws this spot again by itself, without him.
  on('ui.fault', async ($, e, next) => {
    const now = await read($, stage)
    if (!isAway && !now.isOff && e.element === nameOf(now)) await stepOut($)

    return next(e)
  })

  // The band above the message box is the only place in a terminal's classic layout. Anywhere else he has a better one.
  on('ui.render', { component: 'AbovePrompt', surface: 'terminal' }, async ($, e, next) => {
    terminal.isClassic = e.viewport?.isFullscreen === false
    if (!terminal.isClassic) return next(e)

    const [now, here, picked] = await Promise.all([read($, stage), visitNow($), classicNow($)])
    const room = roomInClassic(e.props.bodyColumns, e.props.maxRows)
    if (now.isOff || here === 'gone' || picked === 'off' || e.props.hasSurvey || room === undefined || (await isReadOut($))) return next(e)
    const { Box, Client } = $.ui.resolve(e)
    const kept = await read($, crew)
    const doing = kept === START ? latest : kept
    const [everyone, movement, most, chosen] = await Promise.all([wornNow($), movementNow($), companyNow($), chosenNow($)])
    const columns = columnsFor(room)

    return (
      <Box width={e.props.bodyColumns} height={ROWS} justifyContent="flex-end">
        <Client key={nameOf(now)} module="./clawd.tsx" width={columns} height={ROWS} props={{ ...doing, room, most, everyone, ...(movement === 'always' && { moves: true }), ...(Object.keys(chosen).length > 0 && { chosen }), style: await styleHere($), ...(terminal.isPlain && { isPlain: true }), isUp: here === 'here' }} />
      </Box>
    )
  })

  // Other mods may have rows there as well. They go above him, as he is to stand on the message box.
  on('ui.render', { component: 'AbovePromptList', surface: 'terminal' }, ($, e, next) => {
    const isHis = ({ plugin }: { plugin: string }): boolean => plugin === 'busy-clawd'
    const { rows } = e.props
    if (!terminal.isClassic || !rows.slice(0, -1).some(isHis)) return next(e)

    return next({ ...e, props: { ...e.props, rows: [...rows.filter(row => !isHis(row)), ...rows.filter(isHis)] } })
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'terminal') return next(e)

    const now = await read($, stage)
    if (now.isOff) return next(e)
    const { Box, Client } = $.ui.resolve(e)
    const isTerminal = e.surface === 'terminal'
    const { floatColumns, floatRows, maxColumns } = e.props
    const room = isTerminal ? roomInTerminal(floatColumns) : roomFor(floatColumns, maxColumns)
    const rows = isTerminal ? rowsFor(floatRows) : HEIGHT / PER_ROW
    if (room === undefined || rows === undefined) return next(e)
    const kept = await read($, crew)
    const doing = kept === START ? latest : kept
    const [everyone, movement] = await Promise.all([wornNow($), movementNow($)])
    const most = await companyNow($)
    const chosen = await chosenNow($)
    const way = await arrives($, chosen)
    // Something else was ticked, or he can't do it any more. Nothing can be told while something is being drawn.
    if (await isOutdated($, isRoomForTwo()).catch(() => false)) $.clock.after(1, () => void changeOver($).catch(() => undefined))
    const columns = isTerminal ? columnsFor(room) : (WIDTH + room * HELPER_WIDTH) / PER_COLUMN

    // He is drawn on the taskbar with the very same things.
    if (!isTerminal) feed({ ...doing, room, most, everyone, ...(movement === 'always' && { moves: true }), ...(Object.keys(chosen).length > 0 && { chosen }) })

    // He stands on the message box's top edge, near its right end, at every window size.
    return (
      <Box width={0} height={0}>
        <Box position="absolute" anchor="above" right={FROM_RIGHT} bottom={isTerminal ? -LOWER : 0} width={columns} height={rows}>
          <Client key={nameOf(now)} module="./clawd.tsx" width={columns} height={rows} props={{ ...doing, room, most, everyone, ...(movement === 'always' && { moves: true }), ...(Object.keys(chosen).length > 0 && { chosen }), ...(way !== undefined && { arrives: way }), ...(isTerminal && { rows, style: await styleHere($), ...(terminal.isPlain && { isPlain: true }) }) }} />
        </Box>
      </Box>
    )
  })
}
