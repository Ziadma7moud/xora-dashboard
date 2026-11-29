import { useQuery } from '@tanstack/react-query'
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
import { toView, type ForcedView } from '@/features/shared/dashboard/cardView'
import type { Patient } from '@/types/models'

export type { ForcedView }

const EMPTY_STATS: ReceptionStats = {
  registeredToday: 0,
  activeVisits: 0,
  criticalCases: 0,
  completedToday: 0,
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
