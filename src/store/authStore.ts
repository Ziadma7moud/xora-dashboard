import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Session } from '@/types/models'

type AuthState = {
  session: Session | null
  signIn: (session: Session) => void
  signOut: () => void
}

/** Signed-in session (token + role), persisted so a page refresh keeps the user logged in. */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      signIn: (session) => set({ session }),
      signOut: () => set({ session: null }),
    }),
    // Version 1: sessions carry the API token. Older sessions have to sign in again.
    {
      name: 'xora-session',
      version: 1,
      migrate: () => ({ session: null }) as unknown as AuthState,
    },
  ),
)
