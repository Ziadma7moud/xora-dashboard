import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  seedAccounts,
  seedNotifications,
  seedPatients,
  seedStaff,
  seedUploadAlerts,
  seedVisits,
} from '@/mocks/seed'
import type { AppNotification, Patient, Staff, UploadAlert, Visit } from '@/types/models'

type Account = (typeof seedAccounts)[number]

type DbData = {
  staff: Staff[]
  accounts: Account[]
  patients: Patient[]
  visits: Visit[]
  notifications: AppNotification[]
  /** Radiology uploads that did not finish. */
  uploadAlerts: UploadAlert[]
  /** Password-reset links that were sent: token -> account email. */
  resetTokens: Record<string, string>
}

type DbState = DbData & {
  /** Low-level setter used only by `src/api`. Components must go through the API + TanStack Query. */
  update: (fn: (data: DbData) => Partial<DbData>) => void
  reset: () => void
}

const initialData = (): DbData => ({
  staff: seedStaff,
  accounts: seedAccounts,
  patients: seedPatients,
  visits: seedVisits,
  notifications: seedNotifications,
  uploadAlerts: seedUploadAlerts,
  resetTokens: {},
})

/** Shared in-memory mock database, persisted to localStorage so every role sees the same data. */
export const useDb = create<DbState>()(
  persist(
    (set, get) => ({
      ...initialData(),
      update: (fn) => set(fn(get())),
      reset: () => set(initialData()),
    }),
    // Bump `version` whenever the seed shape changes: older saved data is replaced by the new seed.
    { name: 'xora-db', version: 7, migrate: () => initialData() as DbState },
  ),
)

/** Read a snapshot outside React (used by the API layer). */
export const db = () => useDb.getState()
