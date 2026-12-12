/**
 * Is anybody at the screen? The back-end ends a session that is not used for a while, so requests
 * the app makes on its own (queue refresh and the like) must not count while nobody is there.
 */
const IDLE_AFTER_MS = 60_000

let lastInput = Date.now()

if (typeof window !== 'undefined') {
  const seen = () => {
    lastInput = Date.now()
  }
  for (const event of ['pointerdown', 'pointermove', 'keydown', 'wheel']) {
    window.addEventListener(event, seen, { capture: true, passive: true })
  }
}

export const userIsIdle = () => Date.now() - lastInput > IDLE_AFTER_MS
