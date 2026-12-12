import { useQuery } from '@tanstack/react-query'
import {
  getDoctorStats,
  getMyCases,
  getQueue,
  queryKeys,
  type DoctorStats,
  type MyCase,
  type PriorityQueue,
} from '@/api'
import { toView, type ForcedView } from '@/features/shared/dashboard/cardView'

const EMPTY_STATS: DoctorStats = {
  assigned: 0,
  newToday: 0,
  critical: 0,
  ready: 0,
  completedToday: 0,
}

const EMPTY_QUEUE: PriorityQueue = {
  ready: [],
  awaiting: [],
  counts: { all: 0, ready: 0, awaiting: 0, critical: 0, urgent: 0, normal: 0 },
  fairnessApplied: false,
}

/** The three reads behind the Doctor dashboard; `name` is the signed-in doctor. */
export function useDoctorDashboard(name: string | undefined, forced: ForcedView) {
  const doctor = name ?? ''
  const enabled = !!name
  const stats = useQuery({
    queryKey: queryKeys.doctor.stats(doctor),
    queryFn: () => getDoctorStats(doctor),
    enabled,
  })
  const queue = useQuery({ queryKey: queryKeys.queue(), queryFn: getQueue })
  const cases = useQuery({
    queryKey: queryKeys.doctor.cases(doctor),
    queryFn: () => getMyCases(doctor),
    enabled,
  })
  const queries = [stats, queue, cases]

  return {
    // "Load error" (4040:16445) keeps the cached figures; without a cache they show 0.
    stats: toView(stats, forced === 'error' ? null : forced, EMPTY_STATS),
    queue: toView(queue, forced, EMPTY_QUEUE),
    cases: toView<MyCase[]>(cases, forced, []),
    failed: forced === 'error' || queries.some((q) => q.isError && q.data === undefined),
    /** Time of the newest successful read (0 = none yet). */
    lastUpdatedAt: Math.max(...queries.map((q) => q.dataUpdatedAt)),
    refetchAll: () => queries.forEach((q) => void q.refetch()),
  }
}
