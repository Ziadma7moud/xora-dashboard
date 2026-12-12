import type { ImagingStatus } from '@/types/domain'
import type { ActivityParams, StaffListParams } from './admin'
import type { ImagingListParams } from './imaging'
import type { PatientListParams } from './patients'
import type { VisitListParams } from './visitList'

/** TanStack Query keys — one place so invalidation stays consistent. */
export const queryKeys = {
  me: (userId: string) => ['me', userId] as const,
  notifications: (userId: string) => ['notifications', userId] as const,
  /** Everything patient-related shares the `patients` prefix, so a save can invalidate it all. */
  patients: {
    all: ['patients'] as const,
    list: (params: PatientListParams) => ['patients', 'list', params] as const,
    stats: () => ['patients', 'stats'] as const,
    detail: (id: string) => ['patients', 'detail', id] as const,
    record: (id: string) => ['patients', 'record', id] as const,
  },
  /** Everything visit-related shares the `visits` prefix, so creating a visit can invalidate it all. */
  visits: {
    all: ['visits'] as const,
    list: (params: VisitListParams) => ['visits', 'list', params] as const,
    stats: () => ['visits', 'stats'] as const,
    detail: (id: string) => ['visits', 'detail', id] as const,
  },
  /** Radiology reads are visit reads too: invalidating `visits` refreshes them. */
  imaging: {
    all: ['visits', 'imaging'] as const,
    list: (params: ImagingListParams) => ['visits', 'imaging', 'list', params] as const,
    stats: () => ['visits', 'imaging', 'stats'] as const,
    pending: () => ['visits', 'imaging', 'pending'] as const,
    uploads: () => ['visits', 'imaging', 'uploads'] as const,
    history: (status?: ImagingStatus) => ['visits', 'imaging', 'history', status ?? 'all'] as const,
    detail: (id: string) => ['visits', 'imaging', 'detail', id] as const,
    analysis: (id: string) => ['visits', 'imaging', 'analysis', id] as const,
    images: (id: string) => ['visits', 'imaging', 'images', id] as const,
  },
  /** Doctor reads share the `visits` prefix too. */
  doctor: {
    cases: (doctorName: string) => ['visits', 'doctor', 'cases', doctorName] as const,
    stats: (doctorName: string) => ['visits', 'doctor', 'stats', doctorName] as const,
    case: (visitId: string) => ['visits', 'doctor', 'case', visitId] as const,
    history: (patientId: string) => ['visits', 'doctor', 'history', patientId] as const,
  },
  diagnosisCodes: () => ['diagnosis-codes'] as const,
  medications: () => ['medications'] as const,
  queue: () => ['queue'] as const,
  receptionDashboard: {
    all: ['reception-dashboard'] as const,
    stats: () => ['reception-dashboard', 'stats'] as const,
    recent: () => ['reception-dashboard', 'recent'] as const,
    queue: () => ['reception-dashboard', 'queue'] as const,
    tasks: () => ['reception-dashboard', 'tasks'] as const,
  },
  /** Admin reads: staff, roles, departments, activity, stats and settings. */
  admin: {
    dashboard: () => ['admin', 'dashboard'] as const,
    staffList: (params: StaffListParams) => ['admin', 'staff', 'list', params] as const,
    staffAll: () => ['admin', 'staff', 'all'] as const,
    staffMember: (id: string) => ['admin', 'staff', 'member', id] as const,
    roles: () => ['admin', 'roles'] as const,
    departments: () => ['admin', 'departments'] as const,
    departmentOverview: () => ['admin', 'departments', 'overview'] as const,
    activity: (params: ActivityParams) => ['admin', 'activity', params] as const,
    stats: (weeks: number, departmentId?: string) =>
      ['admin', 'stats', weeks, departmentId ?? 'all'] as const,
    settings: () => ['admin', 'settings'] as const,
  },
}
