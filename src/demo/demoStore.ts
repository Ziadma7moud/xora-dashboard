import { create } from 'zustand'

type DemoState = {
  /** Simulated loss of connection (key O). */
  offline: boolean
  /** The next API request fails as if the server were unreachable (key F). */
  failNext: boolean
  /** The next "Create visit" saves the visit but fails to add it to the queue. */
  failQueueNext: boolean
  /** Key R: the queue acts as if the doctor just saw several critical cases in a row (fairness rule). */
  forceFairness: boolean
  toggleOffline: () => void
  armFailure: () => void
  toggleFairness: () => void
  armQueueFailure: () => void
  /** Called by the mock API: returns true once after `armFailure`. */
  consumeFailure: () => boolean
  /** Called by `createVisit`: returns true once after `armQueueFailure`. */
  consumeQueueFailure: () => boolean
}

/** Demo-only switches that let the presenter force states the real data would not produce. */
export const useDemoStore = create<DemoState>()((set, get) => ({
  offline: false,
  failNext: false,
  failQueueNext: false,
  forceFairness: false,
  toggleOffline: () => set((s) => ({ offline: !s.offline })),
  toggleFairness: () => set((s) => ({ forceFairness: !s.forceFairness })),
  armFailure: () => set({ failNext: true }),
  armQueueFailure: () => set({ failQueueNext: true }),
  consumeFailure: () => {
    if (!get().failNext) return false
    set({ failNext: false })
    return true
  },
  consumeQueueFailure: () => {
    if (!get().failQueueNext) return false
    set({ failQueueNext: false })
    return true
  },
}))
