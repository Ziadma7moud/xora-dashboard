import { formatDuration, getTimer } from '@/lib/timer'
import { visitTimer } from '@/lib/visit'
import { MAX_WAIT_MINUTES } from '@/config/queue'
import type { Priority, TimerState, VisitStatus } from '@/types/domain'

export type Timer = { state: TimerState; label: string }

type Timed = {
  priority: Priority | null
  status: VisitStatus
  arrivalTime: string
  dueAt: string | null
  seenAt?: string | null
}

const left = (dueAt: string, now: number) =>
  `${formatDuration((Date.parse(dueAt) - now) / 1000)} left`

/**
 * Waiting timer on the Doctor lists (Figma 4039:15691, 4039:16750): the time left until `dueAt`
 * where Reception shows the time waited, and "Waited 01:40" once the doctor saw the patient.
 */
export function doctorTimer(visit: Timed, now: number): Timer | null {
  const timer = visitTimer(visit, now)
  if (timer?.state === 'normal') return { state: 'normal', label: left(visit.dueAt!, now) }
  if (timer?.state === 'stopped') {
    return { state: 'stopped', label: timer.label.replace('Seen after', 'Waited') }
  }
  return timer
}

/** The dashboard and Assigned Cases draw "Waited 01:40" in the orange style. */
export function doctorListTimer(visit: Timed, now: number): Timer | null {
  const timer = doctorTimer(visit, now)
  return timer?.state === 'stopped' ? { ...timer, state: 'almost-due' } : timer
}

/**
 * Timer in the case header. Before the AI result it counts up from the arrival ("12:45 waiting").
 * With a priority it stops when the review starts and keeps what it said then, so a case that was
 * late still reads "Overdue +04:12" while it is reviewed.
 */
export function caseHeaderTimer(visit: Timed, now: number): Timer | null {
  if (visit.status === 'completed' || visit.status === 'cancelled') return null
  const arrived = Date.parse(visit.arrivalTime)
  if (!visit.priority || !visit.dueAt) {
    return { state: 'normal', label: `${formatDuration((now - arrived) / 1000)} waiting` }
  }
  const at = visit.status === 'in_review' && visit.seenAt ? Date.parse(visit.seenAt) : now
  const remaining = (Date.parse(visit.dueAt) - at) / 1000
  const timer = getTimer((at - arrived) / 1000, remaining, MAX_WAIT_MINUTES[visit.priority] * 60)
  return timer.state === 'normal' ? { ...timer, label: left(visit.dueAt, at) } : timer
}
