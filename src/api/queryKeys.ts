import type { Role } from '@/types/domain'
import type { PatientListParams } from './patients'

/** TanStack Query keys — one place so invalidation stays consistent. */
export const queryKeys = {
  me: (userId: string) => ['me', userId] as const,
  notifications: (role: Role) => ['notifications', role] as const,
  /** Everything patient-related shares the `patients` prefix, so a save can invalidate it all. */
  patients: {
    all: ['patients'] as const,
    list: (params: PatientListParams) => ['patients', 'list', params] as const,
    stats: () => ['patients', 'stats'] as const,
    detail: (id: string) => ['patients', 'detail', id] as const,
    record: (id: string) => ['patients', 'record', id] as const,
    medical: (id: string) => ['patients', 'medical', id] as const,
  },
  visits: () => ['visits'] as const,
  visit: (id: string) => ['visit', id] as const,
  queue: () => ['queue'] as const,
  receptionDashboard: {
    all: ['reception-dashboard'] as const,
    stats: () => ['reception-dashboard', 'stats'] as const,
    recent: () => ['reception-dashboard', 'recent'] as const,
    queue: () => ['reception-dashboard', 'queue'] as const,
    tasks: () => ['reception-dashboard', 'tasks'] as const,
  },
  staff: (search = '') => ['staff', search] as const,
}
