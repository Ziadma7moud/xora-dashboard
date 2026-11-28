import type { Role } from '@/types/domain'

/** TanStack Query keys — one place so invalidation stays consistent. */
export const queryKeys = {
  me: (userId: string) => ['me', userId] as const,
  notifications: (role: Role) => ['notifications', role] as const,
  patients: (search = '') => ['patients', search] as const,
  patient: (id: string) => ['patient', id] as const,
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
