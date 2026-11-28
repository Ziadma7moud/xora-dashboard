import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import {
  getPendingTasks,
  getQueueSummary,
  getReceptionStats,
  getRecentRegistrations,
  queryKeys,
  type PendingTask,
  type QueueSummary,
  type ReceptionStats,
} from '@/api'
import type { Patient } from '@/types/models'

/** What a dashboard card renders: skeleton, error state, or data (an empty list = empty state). */
export type CardView<T> = { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; data: T }

/** Demo override (keys L / E / 0) applied on top of the real query state. */
export type ForcedView = 'loading' | 'error' | 'empty' | null

const EMPTY_STATS: ReceptionStats = {
  registeredToday: 0,
  activeVisits: 0,
  criticalCases: 0,
  completedToday: 0,
}

/**
 * Last known data wins: when a refetch fails (e.g. offline) the card keeps showing what it had,
 * as in Figma "Dashboard / Offline".
 */
function toView<T>(query: UseQueryResult<T>, forced: ForcedView, empty: T): CardView<T> {
  if (forced === 'loading') return { kind: 'loading' }
  if (forced === 'error') return { kind: 'error' }
  if (forced === 'empty') return { kind: 'ready', data: empty }
  if (query.data !== undefined) return { kind: 'ready', data: query.data }
  return query.isError ? { kind: 'error' } : { kind: 'loading' }
}

/** The four independent reads behind the Receptionist dashboard. */
export function useReceptionDashboard(forced: ForcedView) {
  const keys = queryKeys.receptionDashboard
  const stats = useQuery({ queryKey: keys.stats(), queryFn: getReceptionStats })
  const recent = useQuery({ queryKey: keys.recent(), queryFn: () => getRecentRegistrations(4) })
  const queue = useQuery({ queryKey: keys.queue(), queryFn: getQueueSummary })
  const tasks = useQuery({ queryKey: keys.tasks(), queryFn: () => getPendingTasks(2) })
  const queries = [stats, recent, queue, tasks]

  return {
    stats: toView(stats, forced, EMPTY_STATS),
    recent: toView<Patient[]>(recent, forced, []),
    queue: toView<QueueSummary>(queue, forced, { ready: [], awaiting: [] }),
    tasks: toView<PendingTask[]>(tasks, forced, []),
    /** A read failed with nothing cached to fall back on. */
    failed: forced === 'error' || queries.some((q) => q.isError && q.data === undefined),
    /** Time of the newest successful read (0 = none yet). */
    lastUpdatedAt: Math.max(...queries.map((q) => q.dataUpdatedAt)),
    refetchAll: () => queries.forEach((q) => void q.refetch()),
  }
}
