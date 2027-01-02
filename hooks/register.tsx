import type { EngineInterface, On, Register } from 'claude-code'

import type { Stand } from '../types'
import { actForTool, FOLLOWED, STARTS_AGENTS, TO_SESSION } from './acts'
import { appWordsNow } from './appwords'
import type { JobKind } from './aside'
import { chosenHere, isTried } from './choices'
import { classicNow, goFirst, keepClassic } from './classic'
import { isInEditor, keepEditor } from './editor'
import { lookAtLastArrival } from './entrance'
import { comeBack, fall, isComingBack } from './falls'
import { fullscreenNow, keepFullscreen } from './fullscreen'
import { mindNow, pickUp, report, reportSoon, tell } from './head'
import { checkUsage, HOW_CUT, lookAtFill, lookAtPlan, recount, sent, takeOver, waitForUsage, welcome } from './lookups'
import { isTimeAsked, wantsWord } from './mind'
import { handOver, hearOwn, layOutHis } from './own'
import { carryOn } from './places'
import { takePicture } from './picture'
import { lookAtFirst, lookAtPicked } from './settings'
import { abovePrompt, besidePrompt, hisRowLast, inEditor, isReadOut } from './spots'
import { keepStand, standTyped } from './stand'
import { COMES, HERE_AGAIN, NO_PLACE, NOWHERE, READ_OUT, sentAwayFrom, STANDS, STAYS_AWAY, terminal, TYPE_IT } from './terminal'
import { lookAtLast } from './usage'
import { hangWardrobe, openWardrobe } from './window'
import { wordplayNow } from './wordplay'
import { wordsFor } from './words'

/**
 * What he hears of Claude Code, put in his own words. Nothing is decided in here: `report` takes it to the mind, and what he
 * makes of it is in `mind.ts`. What is looked at in each of these, and what never is, is said where he hears it.
 */

/**
 * What Claude Code puts around a message that another session's Claude wrote. A note from an agent of his own comes in the
 * same way but for this first word, which is all that is looked at.
 */
const LETTER = /^[^<]*<cross-session-message\b/
/** What `TO_SESSION` says at the end of its answer when the message didn't get there. */
const NOT_THERE = /\(delivery: undelivered\b/

/**
 * What Claude Code notes when something in the background ends: its id and its status are all that is read, and they
 * come before anything that anyone wrote.
 */
const ENDED = /<task-id>([\w-]+)<\/task-id>(?:\s*<([\w-]+)>[^<]*<\/\2>)*?\s*<status>(\w+)<\/status>/g
/** The top of a note that only has news of something that goes on, such as a new line from a watch: there is no status in it. */
const NEWS = /<task-id>[\w-]+<\/task-id>(?:\s*<(?!status\b)([\w-]+)>[^<]*<\/\1>)*?\s*<summary>/

/** What there is of what he follows in Claude Code's list of all that runs in the background. */
const KINDS: Readonly<Record<string, JobKind>> = { shell: 'command', monitor: 'watch' }
/** Who wants something, if it isn't somebody who has written it here. */
const WHO: Readonly<Record<string, 'note' | 'agent' | 'schedule' | 'phone'>> = {
  'task-notification': 'note',
  peer: 'agent',
  'scheduled-trigger': 'schedule',
  // Remote Control: the Claude app on a phone, or a browser or an app on another computer. Then Slack, Telegram and the like.
  bridge: 'phone',
  'slack-ping': 'phone',
  channel: 'phone',
}
/** What a command answers that failed, at the very beginning. One that you stopped says so right after it, and one that wasn't allowed to run begins in another way. */
const COMMAND = /^(Bash|PowerShell)$/
const FAILED = /^Exit code \d+(?!\d|\s*\[Request interrupted)/
/** The one he works for, here or from a phone. That only comes up where a response begins, and a page only in the middle of one. */
const YOU: readonly string[] = ['composer', 'sdk', 'bridge']
/** Why a response ended in an error, as far as that matters to him. */
const WHY: Readonly<Record<string, 'noAnswer' | 'noUsage'>> = { overloaded: 'noAnswer', server_error: 'noAnswer', rate_limit: 'noUsage', billing_error: 'noUsage' }

/** And why he isn't let in: you are signed out, the key is wrong or has run out, or this model isn't there for you. It is only told apart from the others if that is ticked. */
const NO_ENTRY: readonly string[] = ['authentication_failed', 'oauth_org_not_allowed', 'account_on_hold', 'verification_required', 'cloud_credential_error', 'model_not_found']

/** `/clawd`, which opens his wardrobe at once, whatever Claude is doing. He gets by without it, if it can't be had: someone may have a command of their own by that name. */
let hasCommand = false
async function addCommand($: EngineInterface): Promise<void> {
  await $.command.register({ name: 'clawd', description: 'Open Clawd’s wardrobe', immediate: true })
  hasCommand = true
}

/** What `/clawd` answers in the classic layout. Nothing, if it is to open his wardrobe: that is of no use where he never comes. */
async function answerInClassic($: EngineInterface, typed: string): Promise<string | undefined> {
  if (await isReadOut($)) return READ_OUT
  const word = typed.trim().toLowerCase()
  if (word === 'on' || word === 'off') await keepClassic($, word)

  return word === 'on' ? COMES : word === 'off' ? STAYS_AWAY : (await classicNow($)) === 'on' ? undefined : NO_PLACE
}

/** The same where he is unless he was sent away: in the fullscreen layout, and in VS Code. */
async function answerWhereHeIs(typed: string, place: string, keep: (which: 'on' | 'off') => Promise<void>): Promise<string | undefined> {
  const word = typed.trim().toLowerCase()
  if (word !== 'on' && word !== 'off') return undefined
  await keep(word)

  return word === 'on' ? HERE_AGAIN : sentAwayFrom(place)
}
/** What `/clawd` answers here, or nothing if it is to open his wardrobe. */
async function answer($: EngineInterface, typed: string, isFullscreen: boolean): Promise<string | undefined> {
  if (terminal.isHere) return isFullscreen ? answerWhereHeIs(typed, 'the terminal', which => keepFullscreen($, which)) : answerInClassic($, typed)

  return (await isInEditor($)) ? answerWhereHeIs(typed, 'VS Code', which => keepEditor($, which)) : undefined
}

/** What `/clawd left`, `/clawd center` and `/clawd right` answer. Where he isn't to be seen just now, it also says how to have him back. */
async function answerStand($: EngineInterface, which: Stand, isFullscreen: boolean): Promise<string> {
  if (await isReadOut($)) return READ_OUT
  await keepStand($, which)
  const away = isFullscreen ? ((await fullscreenNow($)) === 'off' ? sentAwayFrom('the terminal') : undefined) : (await classicNow($)) === 'on' ? undefined : NO_PLACE

  return away === undefined ? STANDS[which] : `${STANDS[which]} ${away}`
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
    if (e.agent_id === undefined && e.reason === 'permission_denied') report($, { is: 'toldNo' })

    return next(e)
  })
}

/** The same for what the session waits for: only that it is you, and never for what. A permission is no news to him. */
const hearWaiting = (on: On): void => {
  on('session.state', ($, e, next) => {
    if (e.waitingFor === 'dialog open' || e.waitingFor === 'input needed') report($, { is: 'waitsForYou' })

    return next(e)
  })
}

/** Which compaction this is, as two may overlap. */
let round = 0
/** What the app's line says where it has nothing to say, and the working word it has from him just now instead. */
const NO_WORD = 'Working'
let appWord: string | undefined
const anyOf = (words: readonly string[]): string | undefined => words[Math.floor(Math.random() * words.length)]

// No theme is set, so every color, panel and font stays the app's own.
export const register: Register = on => {
  hearOwn(on)

  on('session.start', async ($, e, next) => {
    try {
      hearInterruptions(on)
    } catch {
      // An older one, where he can't tell a no from an answer.
    }
    try {
      hearWaiting(on)
    } catch {
      // One that doesn't know of that either. He then has the shield a moment later, once the response is over.
    }
    terminal.isHere = e.surface === 'terminal'
    // Waited for, or `/clawd` as the first thing anyone types would go to Claude.
    await addCommand($).catch(() => undefined)
    // First of all, as he may be drawn any moment now.
    void lookAtLastArrival($).catch(() => undefined)
    void layOutHis($).catch(() => undefined)
    void lookAtLast($).catch(() => undefined)
    // After a reload he picks up where he was, but counts his helpers afresh.
    await pickUp($)
    await recount($).catch(() => undefined)
    // Nothing is left waiting to bring him back after a reload.
    await comeBack($).catch(() => undefined)
    // Not waited for: the store may be slow, and the first message waits until this is over.
    void lookAtFirst($).catch(() => undefined)
    // Whatever he was in the middle of then, such as waiting to get through, is over or will soon be heard of again.
    tell($)
    // Out of usage he is still asleep, but there may be some by now.
    if (mindNow().line.spent !== undefined) void checkUsage($).catch(() => waitForUsage($)).catch(() => undefined)

    return next(e)
  })

  // `/clear`, `/resume`, a rewind and the like put another conversation in this one's place, and nothing says that it starts.
  on('session.load', async ($, e, next) => {
    const done = await next(e)
    if (done.skip === undefined) takeOver($)
    // One that goes on in this window, cleared, branched off or taken back a few steps, rather than a saved one that is opened in it.
    if (done.skip === undefined && (e.id === undefined || e.messages !== undefined)) void carryOn($).catch(() => undefined)

    return done
  })

  // Comes just before the response it starts. Only who sent it matters here, not what it says.
  on('prompt.submit', async ($, e, next) => {
    const isLetter = e.origin.kind === 'peer-send-message' || (e.origin.kind === 'peer' && LETTER.test(e.text))
    const by = isLetter ? 'session' : (WHO[e.origin.kind] ?? 'person')
    const over = by === 'note' ? [...e.text.matchAll(ENDED)].map(([, id = '', , status = '']) => ({ id, how: status === 'completed' || status === 'failed' ? status : 'stopped' }) as const) : []
    report($, { is: 'asked', by, over: over.map(({ id }) => id), isOngoing: by === 'note' && over.length === 0 && NEWS.test(e.text), isMeanwhile: e.turnId !== undefined })
    over.forEach(({ id, how }) => report($, { is: 'over', id, how }))
    if (isTried('page') && e.turnId !== undefined && e.isMeta !== true && YOU.includes(e.origin.kind)) report($, { is: 'page' })
    if (!isLetter || e.turnId === undefined) return next(e)
    const done = await next(e)
    if (done.drop === undefined) report($, { is: 'letter', way: 'in' })

    return done
  })

  // Only the main conversation's own, and only once it has gone through. Nothing here is waited on before it goes, or after.
  on('session.send', async ($, e, next) => {
    if (e.agentId !== undefined || e.origin.kind !== 'model') return next(e)
    report($, { is: 'sends' })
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
    if (e.agentId === undefined) report($, { is: 'triesAgain' })

    return next(e)
  })

  // Goes round every compaction, which may well fail, be cancelled or have nothing to do. What it goes over is passed on
  // unread. A `precompute` only prepares a summary while he carries on with something else, so it is left out.
  on('session.compact', { trigger: ['manual', 'auto', 'plugin'] }, async ($, e, next) => {
    if (e.agentId !== undefined) return next(e)
    const id = (round += 1)
    report($, { is: 'compacts', id })

    let isDone: boolean | undefined
    try {
      const done = await next(e)
      isDone = done.skip === undefined
      return done
    } finally {
      report($, { is: 'compacted', id, isDone })
    }
  })

  // Says what kind of error ended a response, just before it is over.
  on('classic.StopFailure', ($, e, next) => {
    if (e.agent_id === undefined) report($, { is: 'failed', why: WHY[e.error] ?? (isTried('lock') && NO_ENTRY.includes(e.error) ? 'noEntry' : 'other') })

    return next(e)
  })

  // Lists what still runs in the background at the end of a response, in case one was missed, or ended without a word.
  on('classic.Stop', ($, e, next) => {
    if (e.background_tasks !== undefined) {
      const all = e.background_tasks.flatMap(({ id, type, status }) => {
        const kind = KINDS[type]
        return kind !== undefined && (status === 'running' || status === 'pending') ? [{ id, kind }] : []
      })
      report($, { is: 'listed', all })
    }
    // Loops and reminders: how many wait, and whether they come again. What they say is in there as well, and never looked at.
    if (e.session_crons !== undefined) {
      const often = e.session_crons.filter(({ recurring }) => recurring).length
      report($, { is: 'planned', once: e.session_crons.length - often, often })
    }

    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      report($, { is: 'comesUp' })
      // Each response has a working word of its own in the app as well.
      appWord = undefined
      // If nobody can say what time it is, it is taken to be long after the last one.
      report($, { is: 'begins', at: isTimeAsked(mindNow()) ? await $.clock.now().catch(() => undefined) : undefined })
      if (!isComingBack()) void comeBack($).catch(() => undefined)
      // Someone may have picked something else for him in another session.
      void lookAtPicked($).catch(() => undefined)
      void recount($).catch(() => undefined)
    } else void welcome($, e.agentId)

    return next(e)
  })

  // Which agents belong to a workflow is only said as they are started. Of what they are to do nothing is looked at.
  on('agent.spawn', async ($, e, next) => {
    const started = await next(e)
    if (e.workflow !== undefined && started.agentId !== undefined) report($, { is: 'inSwarm', id: started.agentId, run: e.workflow.runId })

    return started
  })

  // Watches the kind of each piece as it streams, never its words, and passes every piece on unchanged.
  on('turn.step', async function* ($, e, next) {
    const isHis = e.agentId === undefined
    if (isHis) report($, { is: 'asks' })
    // How full the conversation is and whether Claude plans may change with every request. Neither is looked at if that isn't ticked.
    if (isHis) void lookAtFill($).catch(() => undefined)
    if (isHis) void lookAtPlan($).catch(() => undefined)
    try {
      for await (const piece of next(e)) {
        if (isHis) {
          report($, { is: piece.kind === 'engine' ? 'maybeThrough' : 'through' })
          if (piece.kind === 'stop' && piece.stopReason === 'refusal') report($, { is: 'flagged' })
          if (piece.kind === 'thinking') report($, { is: 'thinks' })
          else if (piece.kind === 'text') report($, { is: 'writes', act: 'reply' })
          else if (piece.kind === 'tool') {
            const act = actForTool(piece.name)
            const isUnheard = /^(Web|mcp__)/.test(piece.name) && !FOLLOWED.test(piece.name)
            if (act !== undefined) report($, { is: 'writes', act, ...(isUnheard && { id: piece.id }) })
          }
        }
        yield piece
      }
    } finally {
      if (isHis) report($, { is: 'answered' })
    }
  })

  on('tool.call', { tool: FOLLOWED }, async ($, e, next) => {
    // From now on it matters who starts an agent.
    if (e.agentId !== undefined && STARTS_AGENTS.test(e.tool)) report($, { is: 'startsAgents' })
    const act = e.agentId === undefined ? actForTool(e.tool) : undefined
    if (act === undefined) {
      const done = await next(e)
      const { backgroundTaskId, taskId } = Object(done.result) as { [key: string]: unknown }
      const id = e.tool === 'Monitor' ? taskId : backgroundTaskId
      if (typeof id === 'string') report($, { is: 'theirs', id })

      return done
    }
    report($, { is: 'tool', id: e.tool_use_id, act })

    try {
      const done = await next(e)
      // All that is looked at in what a tool answers: whether it is still running in the background, by which id and for how long at most, or was stopped there.
      const { backgroundTaskId, backgroundEndsWithFinalResponse, task_id, agentId, taskId, timeoutMs, endsWithFinalResponse } = Object(done.result) as { [key: string]: unknown }
      report($, { is: 'started', ids: [backgroundTaskId, agentId, taskId].filter(id => typeof id === 'string') })
      if (typeof backgroundTaskId === 'string' && backgroundEndsWithFinalResponse !== true) report($, { is: 'leftRunning', one: { id: backgroundTaskId, kind: 'command' } })
      if (e.tool === 'Monitor' && typeof taskId === 'string' && endsWithFinalResponse !== true) report($, { is: 'leftRunning', one: { id: taskId, kind: 'watch' }, ...(typeof timeoutMs === 'number' && timeoutMs > 0 && { lasts: timeoutMs }) })
      if (e.tool === 'TaskStop' && typeof task_id === 'string') report($, { is: 'over', id: task_id, how: 'stopped' })
      if (e.tool === TO_SESSION && done.deny === undefined && done.isError !== true && !NOT_THERE.test(done.text ?? '')) report($, { is: 'letter', way: 'out' })
      // Claude Code says itself that a search which found nothing is no failure.
      if (isTried('mishap') && COMMAND.test(e.tool) && done.isError === true && FAILED.test(done.text ?? '')) report($, { is: 'mishap' })

      return done
    } finally {
      report($, { is: 'toolOver', id: e.tool_use_id })
    }
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      report($, { is: 'ends', how: e.reason })
      if (report($, { is: 'endedAt', at: await $.clock.now() }).line.isUnsure) void checkUsage($).catch(() => undefined)
      void recount($).catch(() => undefined)
      void lookAtFill($).catch(() => undefined)
    } else report($, { is: 'agentEnded', id: e.agentId, how: HOW_CUT[e.reason] })

    return next(e)
  })

  hangWardrobe(on)

  // What the classic layout drew last stays in the terminal, so there he goes first.
  on('command.run', { command: ['exit', 'quit', 'tui'] }, ($, e, next) => (terminal.isClassic ? goFirst($, () => next(e)) : next(e)))

  // Comes from his own drawing, and only ever says one of five things: how he looks now, where he is a picture, which silly thing he has begun with,
  // he was right-clicked, he is on the screen, and somebody may have picked something else for him in another session, or he is to have something on that they made themselves and he hasn't got.
  on('ui.message', ($, e, next) => {
    const handed = handOver(e.data)
    if (handed !== undefined) return { props: handed }
    const sent = takePicture($, e.requestId, e.data)
    if (sent !== undefined) {
      if (sent.isAsked) void answerRightClick($).catch(() => undefined)
      if (sent.isLooking) void lookAtPicked($).catch(() => undefined)
      if (sent.did !== undefined) report($, { is: 'did', which: sent.did })
      return {}
    }
    const said = JSON.stringify(e.data)
    if (said === '{"look":true}') {
      void lookAtPicked($).catch(() => undefined)
      return {}
    }
    const { did } = Object(e.data) as { did?: unknown }
    if (typeof did === 'number') {
      report($, { is: 'did', which: did })
      return {}
    }
    if (said === '{"wardrobe":true}') void answerRightClick($).catch(() => undefined)

    return next(e)
  })

  // The same for whoever would rather type, or whose terminal keeps right-clicks to itself.
  on('command.run', { command: 'clawd' }, async ($, e, next) => {
    if (!hasCommand) return next(e)
    // In the app he stays at the right end: anywhere else he would be in front of its button that goes to the latest message.
    const stand = terminal.isHere ? standTyped(e.args) : undefined
    if (stand !== undefined) return { text: await answerStand($, stand, e.presentation.isFullscreen), isTextDisplayOnly: true }
    const text = await answer($, e.args, e.presentation.isFullscreen)
    if (text !== undefined) return { text, isTextDisplayOnly: true }
    const isOpen = await openWardrobe($).catch(() => false)

    return isOpen ? {} : { text: NOWHERE, isTextDisplayOnly: true }
  })

  // Only the word is looked at, and Claude Code draws its line just as it would.
  on('ui.render', { component: 'Spinner', surface: 'terminal' }, async ($, e, next) => {
    reportSoon($, { is: 'word', word: (await wordplayNow($)) === 'on' ? e.props.word : '' })

    return next(e)
  })

  // The app has no working words: its line says what the step is, and "Working" where it has nothing to say. That stays so, unless words
  // were asked for in his wardrobe. Then it gets one that he has something to do for, and keeps it until he has acted it out, or else
  // for the whole response.
  on('ui.render', { component: 'Spinner', surface: 'desktop' }, async ($, e, next) => {
    if (e.props.word !== NO_WORD || e.props.message !== null) return next(e)
    if ((await appWordsNow($)) === 'off') {
      reportSoon($, { is: 'word', word: '' })
      return next(e)
    }
    const mind = mindNow()
    if (appWord === undefined || wantsWord(mind)) appWord = anyOf(wordsFor(chosenHere()).filter(word => word !== appWord && !mind.did.includes(word))) ?? appWord
    if (appWord === undefined) return next(e)
    reportSoon($, { is: 'word', word: appWord })

    return next({ ...e, props: { ...e.props, word: appWord } })
  })

  // Only says that a drawing of his failed. The app then draws this spot again by itself, without him.
  on('ui.fault', async ($, e, next) => {
    await fall($, e.element)

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt', surface: 'terminal' }, async ($, e, next) => (await abovePrompt($, e)) ?? next(e))
  on('ui.render', { component: 'AbovePrompt', surface: 'vscode' }, async ($, e, next) => (await inEditor($, e)) ?? next(e))

  // Other mods may have rows there as well. They go above him.
  on('ui.render', { component: 'AbovePromptList', surface: 'terminal' }, (_, e, next) => {
    const rows = hisRowLast(e.props.rows)

    return next(rows === undefined ? e : { ...e, props: { ...e.props, rows } })
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => (await besidePrompt($, e)) ?? next(e))
}
