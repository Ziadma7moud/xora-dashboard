import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Session } from '@/types/models'

type AuthState = {
  session: Session | null
  signIn: (session: Session) => void
  signOut: () => void
}

/** Signed-in session, persisted so a page refresh keeps the user logged in. */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      signIn: (session) => set({ session }),
      signOut: () => set({ session: null }),
    }),
    { name: 'xora-session' },
  ),
)
