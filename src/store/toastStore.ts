import { create } from 'zustand'
import type { FeedbackType } from '@/components/ui/Alert'

export type ToastMessage = { id: number; type: FeedbackType; title: string; message?: string }

type ToastState = {
  toasts: ToastMessage[]
  show: (toast: Omit<ToastMessage, 'id'>) => void
  dismiss: (id: number) => void
}

let nextId = 1
const AUTO_DISMISS_MS = 4000

/** Success / Info auto-dismiss; Warning / Error stay until dismissed (Figma "Toast" note). */
export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  show: (toast) => {
    const id = nextId++
    set({ toasts: [...get().toasts, { ...toast, id }] })
    if (toast.type === 'success' || toast.type === 'info') {
      window.setTimeout(() => get().dismiss(id), AUTO_DISMISS_MS)
    }
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}))

/** Shortcut usable outside React components (e.g. in mutation callbacks). */
export const toast = (t: Omit<ToastMessage, 'id'>) => useToastStore.getState().show(t)
