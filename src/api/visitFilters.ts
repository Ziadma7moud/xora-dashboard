import { ACTIVE_VISIT, PRIORITY_RANK, READY_FOR_DOCTOR } from '@/config/queue'
import { daysAgo } from '@/lib/dates'
import type { Visit } from '@/types/models'

/** Shared visit predicates, so the dashboard, Emergency Visits and the queue count the same way. */

export const isToday = (iso?: string | null) => !!iso && daysAgo(iso) === 0

/** Saved and added to the priority queue (a failed queue update leaves `queued: false`). */
export const isQueued = (v: Visit) => v.queued !== false

export const isOpen = (v: Visit) => ACTIVE_VISIT.includes(v.status)

/** Has a priority and waits for (or is with) the doctor — "Ready for the doctor". */
export const isReady = (v: Visit) =>
  isQueued(v) && !!v.priority && READY_FOR_DOCTOR.includes(v.status)

/** In the queue without a priority yet — "Awaiting priority". */
export const isAwaiting = (v: Visit) => isQueued(v) && !v.priority && v.status !== 'completed'

export const isCompletedToday = (v: Visit) => v.status === 'completed' && isToday(v.completedAt)

/** Ready visits ordered by priority, then longest wait. */
export function readyVisits(visits: Visit[]): Visit[] {
  return visits
    .filter(isReady)
    .sort(
      (a, b) =>
        PRIORITY_RANK[a.priority!] - PRIORITY_RANK[b.priority!] ||
        a.arrivedAt.localeCompare(b.arrivedAt),
    )
}

/** Visits awaiting a priority, newest first. */
export function awaitingVisits(visits: Visit[]): Visit[] {
  return visits.filter(isAwaiting).sort((a, b) => b.arrivedAt.localeCompare(a.arrivedAt))
}
