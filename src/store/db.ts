import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  AccountRow,
  ActivityLogRow,
  AnalysisRow,
  DiagnosisRow,
  ImagingRow,
  NotificationRow,
  PatientRow,
  PrescriptionRow,
  ReportRow,
  RoleRow,
  VisitRow,
  XrayImageRow,
} from '@/mocks/rows'
import { seedActivityLogs, seedRoles, seedSettings } from '@/mocks/seed/admin'
import { seedNotifications } from '@/mocks/seed/notifications'
import { seedPatients } from '@/mocks/seed/patients'
import { seedAccounts, seedUsers } from '@/mocks/seed/staff'
import { seedCases, seedDiagnoses } from '@/mocks/seed/visits'
import type { AccountLock, Settings, User } from '@/types/models'

export type DbData = {
  users: User[]
  accounts: AccountRow[]
  patients: PatientRow[]
  visits: VisitRow[]
  imagingRequests: ImagingRow[]
  images: XrayImageRow[]
  analyses: AnalysisRow[]
  diagnoses: DiagnosisRow[]
  reports: ReportRow[]
  prescriptions: PrescriptionRow[]
  notifications: NotificationRow[]
  activityLogs: ActivityLogRow[]
  roles: RoleRow[]
  settings: Settings
  /** Password-reset links that were sent: token -> account email. */
  resetTokens: Record<string, string>
  /** Staff invite links that were sent: token -> user id. */
  inviteTokens: Record<string, string>
  /** Wrong passwords since the last good login, by user id, and the lock they caused. */
  loginFailures: Record<string, AccountLock>
}

type DbState = DbData & {
  /** Low-level setter used only by the mock server. Components go through the API layer. */
  update: (fn: (data: DbData) => Partial<DbData>) => void
  reset: () => void
}

const present = <T>(value: T | undefined): value is T => value !== undefined

const initialData = (): DbData => ({
  users: seedUsers,
  accounts: seedAccounts,
  patients: seedPatients,
  visits: seedCases.map((c) => c.visit),
  imagingRequests: seedCases.map((c) => c.imaging).filter(present),
  images: seedCases.flatMap((c) => c.images),
  analyses: seedCases.map((c) => c.analysis).filter(present),
  diagnoses: seedDiagnoses,
  reports: [],
  prescriptions: [],
  notifications: seedNotifications,
  activityLogs: seedActivityLogs,
  roles: seedRoles,
  settings: seedSettings,
  resetTokens: {},
  inviteTokens: {},
  loginFailures: {},
})

/** Shared mock database, persisted to localStorage so every role sees the same data. */
export const useDb = create<DbState>()(
  persist(
    (set, get) => ({
      ...initialData(),
      update: (fn) => set(fn(get())),
      reset: () => set(initialData()),
    }),
    // Bump `version` whenever the seed shape changes: older saved data is replaced by the new seed.
    { name: 'xora-db', version: 15, migrate: () => initialData() as DbState },
  ),
)

/** Read a snapshot outside React (used by the mock server). */
export const db = () => useDb.getState()
