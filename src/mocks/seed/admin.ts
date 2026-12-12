import type { Role } from '@/types/domain'
import type { Permission, RoleInfo, Settings } from '@/types/models'
import { seedId } from '../ids'
import type { ActivityLogRow, RoleRow } from '../rows'
import { STAFF_IDS } from './staff'
import { todayAt } from './time'

/** The four roles: description and locked permissions are fixed by the system (back-end `constants/roles.js`). */
export const ROLE_DEFINITIONS: Record<
  Role,
  Pick<RoleInfo, 'name' | 'description' | 'lockedPermissions'> & { defaults: Permission[] }
> = {
  doctor: {
    name: 'Doctor',
    description: 'Reviews cases, X-rays and AI results and makes the final clinical decision.',
    lockedPermissions: [],
    defaults: ['patients.view', 'imaging.view', 'analysis.view', 'clinical.view', 'clinical.write'],
  },
  receptionist: {
    name: 'Receptionist',
    description: 'Registers patients, creates emergency visits and follows the priority queue.',
    lockedPermissions: [],
    defaults: ['patients.write', 'patients.view'],
  },
  radiographer: {
    name: 'Radiology Technician',
    description: 'Verifies patients, uploads X-rays and monitors AI analysis. Cannot diagnose.',
    lockedPermissions: [],
    defaults: ['imaging.view', 'imaging.upload', 'analysis.view'],
  },
  admin: {
    name: 'Admin',
    description:
      'Manages staff accounts, roles, permissions and system settings. No clinical access.',
    lockedPermissions: ['staff.manage', 'roles.manage'],
    defaults: ['staff.manage', 'roles.manage', 'activity.view', 'settings.manage'],
  },
}

export const ROLE_ORDER: Role[] = ['doctor', 'receptionist', 'radiographer', 'admin']

/** Permissions that open patient data. The admin role can never have them. */
export const MEDICAL_PERMISSIONS: Permission[] = [
  'patients.write',
  'patients.view',
  'imaging.view',
  'imaging.upload',
  'analysis.view',
  'clinical.view',
  'clinical.write',
]

export const seedRoles: RoleRow[] = ROLE_ORDER.map((key) => ({
  key,
  permissions: [...ROLE_DEFINITIONS[key].defaults],
}))

/** Waits and quota are fixed by the system; the rest is what the admin may change. */
export const seedSettings: Settings = {
  waitMinutes: { critical: 0, urgent: 15, normal: 30 },
  fairnessQuota: 3,
  priorityThresholds: { critical: 70, urgent: 40 },
  ai: { autoStart: true, retries: 1, escalateToAdmins: true },
  security: {
    adminTwoStep: false,
    sessionTimeoutMinutes: 30,
    lockoutThreshold: 5,
    lockoutMinutes: 15,
    passwordExpiryDays: 90,
  },
  notifications: { lockedAccountEmail: true, dailySummary: false, dailySummaryAt: '07:00' },
}

type Entry = [
  at: string,
  userId: string | null,
  module: string,
  action: string,
  result?: 'success' | 'failed',
]

const day = (days: number, hours: number, minutes: number) => {
  const d = new Date(todayAt(hours, minutes))
  d.setDate(d.getDate() - days)
  return d.toISOString()
}

/**
 * Audit log. The first three lines are the ones on the Admin dashboard (4045:23181); the rest
 * give System Activity a second page and a "Failed" filter. Entries name patients and visits by
 * code only, never by name: the admin may not see patient data.
 */
const entries: Entry[] = [
  [todayAt(10, 42), STAFF_IDS.omar, 'imaging', 'Uploaded X-ray for ER-2026-00418'],
  [todayAt(10, 31), STAFF_IDS.sara, 'users', 'Changed role for Dr. Salma Nour'],
  [todayAt(8, 14), STAFF_IDS.karim, 'auth', 'Account locked after failed sign-ins', 'failed'],
  [todayAt(7, 58), STAFF_IDS.mona, 'patients', 'Registered patient PT-004191'],
  [todayAt(7, 52), STAFF_IDS.mona, 'visits', 'Opened visit ER-2026-00428'],
  [todayAt(7, 48), STAFF_IDS.salma, 'clinical', 'Completed visit ER-2026-00417'],
  [todayAt(7, 40), null, 'imaging', 'AI analysis failed for visit ER-2026-00423', 'failed'],
  [todayAt(7, 35), null, 'imaging', 'AI result received for visit ER-2026-00420'],
  [todayAt(7, 20), STAFF_IDS.omar, 'imaging', 'Uploaded the Lateral X-ray of visit ER-2026-00420'],
  [todayAt(7, 15), STAFF_IDS.omar, 'imaging', 'Uploaded the AP X-ray of visit ER-2026-00420'],
  [todayAt(8, 4), STAFF_IDS.karim, 'auth', 'Failed sign-in', 'failed'],
  [todayAt(8, 3), STAFF_IDS.karim, 'auth', 'Failed sign-in', 'failed'],
  [todayAt(7, 5), STAFF_IDS.sara, 'auth', 'Signed in'],
  [day(1, 17, 40), STAFF_IDS.sara, 'settings', 'Changed settings: notifications.dailySummaryAt'],
  [day(1, 16, 22), STAFF_IDS.mona, 'patients', 'Edited patient PT-004187'],
  [day(1, 15, 58), STAFF_IDS.salma, 'imaging', 'Requested a new AP image for visit ER-2026-00415'],
  [day(1, 15, 10), STAFF_IDS.karim, 'clinical', 'Completed visit ER-2026-00414'],
  [
    day(1, 14, 3),
    STAFF_IDS.omar,
    'imaging',
    'Reported an identity mismatch on visit ER-2026-00413',
    'failed',
  ],
  [day(1, 13, 20), STAFF_IDS.sara, 'users', 'Added staff member Hoda Ali (receptionist)'],
  [
    day(1, 11, 45),
    STAFF_IDS.sara,
    'roles',
    'Changed the permissions of the Doctor role: +analysis.view',
  ],
  [day(1, 9, 15), STAFF_IDS.mona, 'visits', 'Cancelled visit ER-2026-00411'],
  [day(1, 8, 4), STAFF_IDS.sara, 'auth', 'Signed in'],
  [day(2, 18, 30), STAFF_IDS.omar, 'auth', 'Signed out'],
  [day(2, 17, 2), STAFF_IDS.karim, 'imaging', 'Retried the AI analysis of visit ER-2026-00409'],
  [day(2, 14, 44), STAFF_IDS.mona, 'patients', 'Registered patient PT-004185'],
  [day(2, 13, 31), STAFF_IDS.sara, 'users', 'Deactivated the account of Dr. Youssef Kamal'],
  [day(2, 12, 6), STAFF_IDS.salma, 'clinical', 'Completed visit ER-2026-00408'],
  [day(2, 10, 10), null, 'imaging', 'AI result received for visit ER-2026-00408'],
  [day(3, 16, 50), STAFF_IDS.sara, 'settings', 'Changed settings: ai.retries'],
  [day(3, 15, 15), STAFF_IDS.mona, 'visits', 'Opened visit ER-2026-00407'],
  [
    day(3, 11, 20),
    STAFF_IDS.omar,
    'imaging',
    'Escalated the failed AI analysis of visit ER-2026-00406',
  ],
  [day(3, 9, 40), null, 'imaging', 'AI analysis failed for visit ER-2026-00406', 'failed'],
  [
    day(4, 17, 25),
    STAFF_IDS.karim,
    'imaging',
    'Reminded radiology about the X-ray of visit ER-2026-00405',
  ],
  [day(4, 13, 55), STAFF_IDS.mona, 'patients', 'Edited the medical history of patient PT-004180'],
  [day(5, 12, 12), STAFF_IDS.sara, 'users', 'Edited staff member Ahmed Samy'],
]

export const seedActivityLogs: ActivityLogRow[] = entries.map(
  ([at, userId, module, action, result = 'success'], i) => ({
    id: seedId('activity', i + 1),
    at,
    userId,
    module,
    action,
    result,
  }),
)
