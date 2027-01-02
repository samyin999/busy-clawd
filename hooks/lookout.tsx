import type { ClientModule, ClientSurface } from 'claude-code'

/**
 * Has what was picked for him looked up again while he can be seen: it may have been changed in another session, and nobody tells this
 * one. No drawing runs where nobody can see it, so that costs nothing there, and is at once as somebody comes back.
 */

/** How often, in milliseconds, and how soon after it is drawn anew. */
const LOOKS_EVERY = 2000
const SOON = 300

/** Told the time at every tick, asks for that whenever it is time, and answers whether it just has. `putOff` is for when something else is said: only the last thing in a frame is heard. */
export const lookout = (surface: ClientSurface<any>): { tick: (now: number) => boolean; putOff: () => void } => {
  let lookedAt = performance.now() - LOOKS_EVERY + SOON

  return {
    tick: now => {
      if (!surface.isWindowFocused || now - lookedAt < LOOKS_EVERY) return false
      lookedAt = now
      surface.post({ look: true })

      return true
    },
    putOff: () => void (lookedAt = performance.now()),
  }
}

/** What there is in his place where he was sent away: nothing to see, but it hears when he is to be back. */
const Lookout: ClientModule<Record<string, never>, true> = (_, surface) => {
  const { Box } = surface.elements
  if (surface.state === undefined) {
    const { tick } = lookout(surface)
    surface.setState(true)
    surface.every(500, () => void tick(performance.now()))
  }

  return <Box />
}

export default Lookout
