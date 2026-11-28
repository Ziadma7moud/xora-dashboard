import { create } from 'zustand'

type DemoState = {
  /** Simulated loss of connection (key O). */
  offline: boolean
  /** The next API request fails as if the server were unreachable (key F). */
  failNext: boolean
  toggleOffline: () => void
  armFailure: () => void
  /** Called by the mock API: returns true once after `armFailure`. */
  consumeFailure: () => boolean
}

/** Demo-only switches that let the presenter force states the real data would not produce. */
export const useDemoStore = create<DemoState>()((set, get) => ({
  offline: false,
  failNext: false,
  toggleOffline: () => set((s) => ({ offline: !s.offline })),
  armFailure: () => set({ failNext: true }),
  consumeFailure: () => {
    if (!get().failNext) return false
    set({ failNext: false })
    return true
  },
}))
