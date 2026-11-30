import { create } from 'zustand'

type DemoState = {
  /** Simulated loss of connection (key O). */
  offline: boolean
  /** The next API request fails as if the server were unreachable (key F). */
  failNext: boolean
  /** Key R: the mock queue acts as if several critical cases were just taken (fairness rule). */
  forceFairness: boolean
  toggleOffline: () => void
  armFailure: () => void
  toggleFairness: () => void
  /** Called by the API client: returns true once after `armFailure`. */
  consumeFailure: () => boolean
}

/** Demo-only switches that let the presenter force states the real data would not produce. */
export const useDemoStore = create<DemoState>()((set, get) => ({
  offline: false,
  failNext: false,
  forceFairness: false,
  toggleOffline: () => set((s) => ({ offline: !s.offline })),
  toggleFairness: () => set((s) => ({ forceFairness: !s.forceFairness })),
  armFailure: () => set({ failNext: true }),
  consumeFailure: () => {
    if (!get().failNext) return false
    set({ failNext: false })
    return true
  },
}))
