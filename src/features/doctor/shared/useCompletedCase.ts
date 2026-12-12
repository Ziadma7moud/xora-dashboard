import { create } from 'zustand'
import { useAuthStore } from '@/store/authStore'

type Completed = { name: string; at: string }

/** The case this doctor closed last, until its message is dismissed or the session ends. */
export const useCompletedCase = create<{
  completed: Completed | null
  show: (completed: Completed) => void
  clear: () => void
}>((set) => ({
  completed: null,
  show: (completed) => set({ completed }),
  clear: () => set({ completed: null }),
}))
useAuthStore.subscribe((state) => {
  if (!state.session) useCompletedCase.getState().clear()
})
