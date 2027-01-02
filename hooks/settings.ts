import type { EngineInterface, RenderSurface } from 'claude-code'

import { APP_WORDS, appWordsNow, keepAppWords, lookAtAppWords } from './appwords'
import { lookAtChoices } from './choices'
import { CLASSIC, classicNow, keepClassic, lookAtClassic } from './classic'
import { lookAgain } from './closet'
import { COMPANY, companyNow, keepCompany, lookAtCompany } from './company'
import { CROWD, crowdNow, keepCrowd, lookAtCrowd } from './crowd'
import { dialsNow, lookAtDials, setDial } from './dialled'
import { DIAL_IDS, DIALS, setTo } from './dials'
import type { DialId, Is } from './dials'
import { editorNow, keepEditor, lookAtEditor } from './editor'
import { FULLSCREEN, fullscreenNow, keepFullscreen, lookAtFullscreen } from './fullscreen'
import { startSession } from './keeper'
import { keepMovement, lookAtMovement, MOVEMENT, movementNow } from './movement'
import { lookAtOwn } from './own'
import { keepStand, lookAtStand, standNow, PLACES } from './stand'
import { keepMaterial, lookAtMaterial, materialNow, MATERIALS } from './style'
import { terminal } from './terminal'
import { keepWordplay, lookAtWordplay, WORDPLAY, wordplayNow } from './wordplay'

/** Everything on the Settings side of his wardrobe, from top to bottom. Whatever is added to the list is in all forms of the window by itself. */

/** What they are sorted into, each with its heading. */
const GROUPS = { looks: 'How he looks and moves', often: 'How often', long: 'How long', place: 'Where he is' } as const

/** One word to choose: what its button is known by, what it says, and whether it is how things are. */
type Choice = { key: string; name: string; isChosen: boolean; choose: () => Promise<void> }
/** A button, and whether it has nothing to do just now. Then it stays, or a terminal's keys would end up on another one, but does nothing. */
export type Press = { key: string; label: string; isIdle: boolean; press: () => Promise<void> }
/**
 * `title` is what the window says by it. It either has a few `choices`, or steps to go along with one button for `less` and one for
 * `more`, and `says` where it is. `isChanged` is whether that isn't how it comes. `hint` is said under it where there is room, with
 * the `rest` of that beside pictures. `aside` is only said in a terminal.
 */
export type Setting = { title: string; aside?: string; hint?: string; rest?: string; isChanged: boolean } & ({ choices: readonly Choice[] } | { says: string; less: Press; more: Press })
/** All that is asked here, and one button that has all of it back as it came. */
export type Settings = { groups: readonly { title: string; settings: readonly Setting[] }[]; back: Press }

type SettingOf<T> = Pick<Setting, 'title' | 'aside' | 'hint' | 'rest'> & {
  id: string
  group: keyof typeof GROUPS
  /** For what is only asked in a terminal, only where it isn't one, only in the desktop app, or only in VS Code. */
  only?: 'terminal' | 'app' | 'desktop' | 'vscode'
  options: readonly (readonly [is: T, name: string])[]
  comes: T
  /** What the two buttons do, read out loud, if its options are steps to go along. */
  steps?: readonly [less: string, more: string]
  now: () => Promise<T>
  keep: (to: T) => Promise<void>
  look?: () => Promise<void>
}
/** One of them in the list, whatever there is to choose from. */
type AnySetting = Pick<SettingOf<unknown>, 'group' | 'only' | 'look'> & { shown: () => Promise<Setting>; goBack: () => Promise<void> }

let pressing: Promise<void> = Promise.resolve()
/** One press after the other, so that two quick ones are two steps. */
const inTurn = (press: () => Promise<void>) => (): Promise<void> => (pressing = pressing.then(press, press))
const settingOf = <T extends string | number>({ id, group, only, options, comes, steps, now, keep, look, ...said }: SettingOf<T>): AnySetting => ({
  group,
  ...(only !== undefined && { only }),
  ...(look !== undefined && { look }),
  goBack: async () => {
    if ((await now()) !== comes) await keep(comes)
  },
  shown: async () => {
    const chosen = await now()
    const isChanged = chosen !== comes
    if (steps === undefined) return { ...said, isChanged, choices: options.map(([is, name]) => ({ key: `${id}-${is}`, name, isChosen: is === chosen, choose: () => keep(is) })) }
    const nextTo = (at: T, by: -1 | 1): T | undefined => options[options.findIndex(([is]) => is === at) + by]?.[0]
    const says = options.find(([is]) => is === chosen)?.[1] ?? ''
    const button = (which: 'less' | 'more', does: string, by: -1 | 1): Press => {
      const isIdle = nextTo(chosen, by) === undefined

      return {
        key: `${which}-${id}`,
        label: `${does}, ${says} now${isIdle ? ' (no further)' : ''}`,
        isIdle,
        // From where it is by then, which may be somewhere else already.
        press: inTurn(async () => {
          const next = nextTo(await now(), by)
          if (next !== undefined) await keep(next)
        }),
      }
    }

    return { ...said, isChanged, says, less: button('less', steps[0], -1), more: button('more', steps[1], 1) }
  },
})
/** Made with `$` at hand, as Claude Code lets it go to nothing but a function that is called by its name. */
function settings($: EngineInterface): readonly AnySetting[] {
  const dial = (id: DialId): AnySetting => {
    const { group, title, steps, comes, less, more } = DIALS[id]

    return settingOf<Is>({ id, group, title, ...(id === 'size' && { only: 'app' }), options: steps, comes, steps: [less, more], now: async () => setTo(id, await dialsNow($)), keep: is => setDial($, id, is) })
  }

  return [
    dial('size'),
    settingOf<number>({
      id: 'company',
      group: 'looks',
      title: 'Minis beside him',
      ...(!terminal.isClassic && { aside: '(one fits, or all as a picture)' }),
      options: COMPANY.toReversed(),
      comes: COMPANY[0][0],
      steps: ['Fewer minis beside him', 'More minis beside him'],
      now: () => companyNow($),
      keep: many => keepCompany($, many),
      look: () => lookAtCompany($),
    }),
    settingOf({
      id: 'movement',
      group: 'looks',
      title: 'Movement',
      hint: 'Always: even if animations are off',
      rest: ' on your computer',
      options: MOVEMENT,
      comes: MOVEMENT[0][0],
      now: () => movementNow($),
      keep: which => keepMovement($, which),
      look: () => lookAtMovement($),
    }),
    settingOf({
      id: 'words',
      group: 'looks',
      title: 'Working words',
      hint: 'On: he acts out words such as “Baking”',
      only: 'terminal',
      options: WORDPLAY,
      comes: WORDPLAY[0][0],
      now: () => wordplayNow($),
      keep: which => keepWordplay($, which),
      look: () => (terminal.isHere ? lookAtWordplay($) : Promise.resolve()),
    }),
    settingOf({
      id: 'words',
      group: 'looks',
      title: 'Working words',
      hint: 'On: “Working” becomes “Baking” and such',
      rest: ', and he acts it out',
      only: 'desktop',
      options: APP_WORDS,
      comes: APP_WORDS[0][0],
      now: () => appWordsNow($),
      keep: which => keepAppWords($, which),
      look: () => (terminal.isHere ? Promise.resolve() : lookAtAppWords($)),
    }),
    settingOf({
      id: 'style',
      group: 'looks',
      title: 'Look in the terminal',
      hint: 'Auto: pixels where it can, such as in kitty and Ghostty',
      only: 'terminal',
      options: MATERIALS,
      comes: MATERIALS[0][0],
      now: () => materialNow($),
      keep: which => keepMaterial($, which),
      // Nothing in the app goes by it.
      look: () => (terminal.isHere ? lookAtMaterial($) : Promise.resolve()),
    }),
    ...DIAL_IDS.filter(id => id !== 'size').map(dial),
    settingOf({
      id: 'stand',
      group: 'place',
      title: 'Where he stands',
      only: 'terminal',
      hint: 'On the left, minis are to his right.',
      options: PLACES,
      comes: PLACES[0][0],
      now: () => standNow($),
      keep: which => keepStand($, which),
      look: () => (terminal.isHere ? lookAtStand($) : Promise.resolve()),
    }),
    settingOf({
      id: 'fullscreen',
      group: 'place',
      title: 'In the fullscreen layout',
      only: 'terminal',
      options: FULLSCREEN,
      comes: FULLSCREEN[0][0],
      now: () => fullscreenNow($),
      keep: which => keepFullscreen($, which),
      look: () => (terminal.isHere ? lookAtFullscreen($) : Promise.resolve()),
    }),
    settingOf({
      id: 'editor',
      group: 'place',
      title: 'In VS Code',
      only: 'vscode',
      options: FULLSCREEN,
      comes: FULLSCREEN[0][0],
      now: () => editorNow($),
      keep: which => keepEditor($, which),
      look: () => (terminal.isHere ? Promise.resolve() : lookAtEditor($)),
    }),
    settingOf({
      id: 'crowd',
      group: 'looks',
      title: 'Several minis',
      hint: 'Only in Pixels: otherwise one fits',
      only: 'terminal',
      options: CROWD,
      comes: CROWD[0][0],
      now: () => crowdNow($),
      keep: which => keepCrowd($, which),
      look: () => (terminal.isHere ? lookAtCrowd($) : Promise.resolve()),
    }),
    settingOf({
      id: 'classic',
      group: 'place',
      title: 'In the classic layout',
      only: 'terminal',
      options: CLASSIC,
      comes: CLASSIC[0][0],
      now: () => classicNow($),
      keep: which => keepClassic($, which),
      look: () => lookAtClassic($),
    }),
  ]
}
/** Those that are asked here, as they are now, for the window. */
export async function settingsNow($: EngineInterface, surface: RenderSurface): Promise<Settings> {
  const asked = settings($).filter(({ only }) => only === undefined || only === surface || (only === 'app' && surface !== 'terminal'))
  const all = await Promise.all(asked.map(async ({ group, shown }) => ({ group, setting: await shown() })))
  const groups = Object.entries(GROUPS).map(([id, title]) => ({ title, settings: all.filter(({ group }) => group === id).map(({ setting }) => setting) }))

  return {
    groups: groups.filter(({ settings }) => settings.length > 0),
    // Only what is on the page: what a terminal asks besides isn't seen in the app.
    back: { key: 'back-to-normal', label: 'Back to normal', isIdle: !all.some(({ setting }) => setting.isChanged), press: inTurn(async () => void (await Promise.all(asked.map(({ goBack }) => goBack())))) },
  }
}
/** Takes over whatever was picked, in this session or another: what they wear, what is ticked, and every setting. And whatever somebody made themselves by now. */
export async function lookAtPicked($: EngineInterface): Promise<void> {
  const all = [lookAgain($), ...settings($).flatMap(({ look }) => look?.() ?? []), lookAtDials($), lookAtChoices($), lookAtOwn($)]
  await Promise.all(all.map(looking => looking.catch(() => undefined)))
}
/** The same as a session starts, also after a reload: what was picked just before that may not have been put away yet. */
export async function lookAtFirst($: EngineInterface): Promise<void> {
  startSession()
  await lookAtPicked($)
}
