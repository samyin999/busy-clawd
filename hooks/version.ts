import type { EngineInterface } from 'claude-code'

/** Whether this Claude Code is at least this new. One that doesn't say is taken to be. */
export async function isSince($: EngineInterface, [major, minor, patch]: readonly [number, number, number]): Promise<boolean> {
  const { base } = await $.session.version().catch(() => ({ base: undefined }))
  const [one = 0, two = 0, three = 0] = (/^\d+\.\d+\.\d+/.exec(base ?? '')?.[0] ?? '').split('.').map(Number)
  if (one === 0) return true

  return one !== major ? one > major : two !== minor ? two > minor : three >= patch
}
