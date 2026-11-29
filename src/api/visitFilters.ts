import {
  ACTIVE_VISIT,
  FAIRNESS_CRITICAL_STREAK,
  PRIORITY_RANK,
  READY_FOR_DOCTOR,
} from '@/config/queue'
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

/** When the doctor saw the visit: opened it for review, or closed it. */
const seenAt = (v: Visit) => v.reviewStartedAt ?? v.completedAt

/** Critical cases the doctor saw in a row, most recent first. */
export function criticalStreak(visits: Visit[]): number {
  const seen = visits
    .filter((v) => v.priority && seenAt(v))
    .sort((a, b) => seenAt(b)!.localeCompare(seenAt(a)!))
  let streak = 0
  for (const v of seen) {
    if (v.priority !== 'critical') break
    streak++
  }
  return streak
}

const isWaiting = (v: Visit) => v.status === 'waiting' || v.status === 'overdue'

/** Ready visits in queue order, and the visit the fairness rule moved to the front (if any). */
export type QueueOrder = { ready: Visit[]; fairnessId: string | null }

/**
 * Queue order (CLAUDE.md "Domain rules"): priority, then longest wait. Fairness rule: after
 * `FAIRNESS_CRITICAL_STREAK` critical cases in a row, the longest-waiting patient who is still
 * waiting takes the next slot (position 1), so lower priorities are not starved.
 * `forceFairness` is the demo switch (key R) that skips the streak check.
 */
export function orderQueue(visits: Visit[], forceFairness = false): QueueOrder {
  const ready = visits
    .filter(isReady)
    .sort(
      (a, b) =>
        PRIORITY_RANK[a.priority!] - PRIORITY_RANK[b.priority!] ||
        a.arrivedAt.localeCompare(b.arrivedAt),
    )
  if (!forceFairness && criticalStreak(visits) < FAIRNESS_CRITICAL_STREAK) {
    return { ready, fairnessId: null }
  }
  const longest = ready
    .filter(isWaiting)
    .reduce<Visit | undefined>(
      (min, v) => (!min || v.arrivedAt < min.arrivedAt ? v : min),
      undefined,
    )
  // The longest-waiting patient is critical, so already at the front: the rule changes nothing.
  if (!longest || longest.priority === 'critical') return { ready, fairnessId: null }
  return { ready: [longest, ...ready.filter((v) => v !== longest)], fairnessId: longest.id }
}

/** Ready visits in queue order (priority, longest wait, fairness rule). */
export function readyVisits(visits: Visit[], forceFairness = false): Visit[] {
  return orderQueue(visits, forceFairness).ready
}

/** Visits awaiting a priority, newest first. */
export function awaitingVisits(visits: Visit[]): Visit[] {
  return visits.filter(isAwaiting).sort((a, b) => b.arrivedAt.localeCompare(a.arrivedAt))
}
