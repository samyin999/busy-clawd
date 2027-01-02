import type { Elements, EngineInterface, RenderSurface } from 'claude-code'

import { isOwn } from './format'
import { plain } from './json'
import { layOutHis, packNameOf } from './own'
import type { KindOfFile, Own } from './own'
import { isOfText } from './terminal'

/**
 * What the window says about what people made themselves: where the files go, with a button that makes that folder and copies its path, and
 * which of them can't be used, and why. The costumes and animations themselves are among all the others there.
 */
export { isOwn } from './format'

/** Names from a file are only ever shown as text, and marked with the pack they are from wherever they are among others. */
export const asYours = (id: string, name: string): string => (isOwn(id) ? `${name} (${packNameOf(id)})` : name)
/** What somebody has on that has no file here: it is gone, or it was picked in the other place. It is as if there was nothing in that slot, so it had better be said. */
export const gone = (id: string): string => `${plain(id.slice(id.indexOf(':') + 1))}, which has no file in ${isOfText() ? 'costumes-cli' : 'costumes-desktop'}`
/** What is one's own hangs in front, where it is found. */
export const yoursFirst = <T,>(all: readonly (readonly [id: string, T])[]): readonly (readonly [id: string, T])[] => [...all.filter(([id]) => isOwn(id)), ...all.filter(([id]) => !isOwn(id))]

type Stall = { says: string; path: string; broken: readonly string[]; press: () => Promise<void> }
/** Sentences of what is wrong that there is room for. */
const MOST_SHOWN = 4

/** Copies where the folder is. If somebody has thrown it away since he put it there, it is there again. */
async function copyPath($: EngineInterface, path: string, surface: RenderSurface): Promise<void> {
  if (!(await $.fs.exists(path).catch(() => true))) await layOutHis($).catch(() => undefined)
  const { isCopied } = await $.ui.copy({ text: path, surface }).catch(() => ({ isCopied: false }))
  $.ui.toast(isCopied ? 'The path of your folder is copied' : `Your folder is ${path}`)
}
/** What there is to say on this page, or nothing on one that has nothing to do with it. `shown` is the pack that is showing there, or `null` for what he comes with. */
export function stallFor($: EngineInterface, { folder, at, packs, costumes, teams, acts, broken }: Own, page: KindOfFile | 'teams' | undefined, shown: string | null, surface: RenderSurface): Stall | undefined {
  // Beside the teams there is nothing to say to whoever has none of their own.
  if (page === undefined || folder === '' || (page === 'teams' && Object.keys(teams).length === 0 && !broken.some(one => one.kind === 'costumes'))) return undefined
  const kind = page === 'teams' ? 'costumes' : page
  const pack = kind === 'costumes' ? packs.find(({ id }) => id === shown && id !== '') : undefined
  const isAmong = pack === undefined && kind === 'costumes' && shown === null && packs.length > 0
  // All collections are at the top.
  const path = pack?.at ?? (isAmong && packs.some(({ id }) => id !== '') ? folder : at[kind])
  const its = broken.filter(one => one.kind === kind).map(({ file, says, isThere }) => (isThere === true ? `${file}: ${says}` : `${file} is left out: ${says}`))
  const isAny = Object.keys(kind === 'costumes' ? { ...costumes, ...teams } : acts).length > 0

  return {
    says: pack !== undefined ? 'This collection is in' : isAmong ? 'Your collections are in' : isAny || its.length > 0 ? 'Yours are in' : `Make your own: ask Claude for ${kind === 'costumes' ? 'a costume' : 'an animation'} for busy-clawd, or put a file in`,
    path,
    broken: its.length > MOST_SHOWN ? [...its.slice(0, MOST_SHOWN - 1), `and ${its.length - MOST_SHOWN + 1} more`] : its,
    press: () => copyPath($, path, surface),
  }
}

/** Where people put what they made for others to have. It opens in the browser, and only if somebody clicks it: nothing here asks it for anything. */
export const MARKETPLACE = 'https://samyin999.github.io/busy-clawd-marketplace/'
/** A Claude Code that has no links gets his wardrobe without this line, and not without his wardrobe. */
const hasLinks = (Link: unknown): boolean => Link !== undefined
export const drawMarketplace = ({ Box, Link, Text }: Pick<Elements['desktop'], 'Box' | 'Link' | 'Text'>) => hasLinks(Link) && (
  <Box flexWrap="wrap" justifyContent="center" columnGap={1} marginBottom={1}>
    <Text size="caption" dimColor>
      Want more? See what other people made, all free:
    </Text>
    <Text size="caption">
      <Link href={MARKETPLACE}>the marketplace</Link>
    </Text>
  </Box>
)

const COPIES = 'Copy path'
/** The same as a list, and beside pictures. */
export const listStall = ({ Box, Button, Text }: Pick<Elements['terminal'], 'Box' | 'Button' | 'Text'>, stall: Stall | undefined) =>
  stall !== undefined && (
    <Box flexDirection="column" marginTop={1}>
      {stall.broken.map(says => (
        <Text color="warning">{says}</Text>
      ))}
      <Text dimColor>{`${stall.says} ${stall.path}`}</Text>
      <Button key="own-path" plain dimColor label={COPIES} onPress={stall.press} />
    </Box>
  )
export const drawStall = ({ Box, Button, Text }: Pick<Elements['desktop'], 'Box' | 'Button' | 'Text'>, stall: Stall | undefined) =>
  stall !== undefined && (
    <Box flexDirection="column" alignItems="center" rowGap={0.3} marginBottom={1}>
      {stall.broken.map(says => (
        <Text size="footnote" color="warning">
          {says}
        </Text>
      ))}
      <Box flexWrap="wrap" justifyContent="center" columnGap={1}>
        <Text size="caption" dimColor>
          {`${stall.says} ${stall.path}`}
        </Text>
        <Button key="own-path" plain label={`${COPIES} of your folder`} onPress={stall.press}>
          <Text size="caption" color="claude">
            {COPIES}
          </Text>
        </Button>
      </Box>
    </Box>
  )
