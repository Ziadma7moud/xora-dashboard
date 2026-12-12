/** Reading a visit: open / ready, its status badge and its waiting timer. */
import { MAX_WAIT_MINUTES, OPEN_STATUSES, READY_STATUSES } from '@/config/queue'
import type { BadgeStatus, ImagingStatus, Priority, TimerState, VisitStatus } from '@/types/domain'
import type { TimelineEventKey, Visit } from '@/types/models'
import { getTimer, stoppedTimer } from './timer'

export const isOpenStatus = (status: VisitStatus) => OPEN_STATUSES.includes(status)

/** Has the AI's priority and waits for (or is with) the doctor — "Ready for the doctor". */
export const isReadyVisit = (v: { priority: Priority | null; status: VisitStatus }) =>
  !!v.priority && READY_STATUSES.includes(v.status)

const VISIT_BADGE: Record<VisitStatus, BadgeStatus> = {
  registered: 'waiting',
  waiting_xray: 'imaging-pending',
  ai_processing: 'ai-processing',
  waiting_doctor: 'waiting',
  called: 'called',
  in_review: 'being-reviewed',
  completed: 'completed',
  cancelled: 'cancelled',
}

export const visitBadge = (status: VisitStatus) => VISIT_BADGE[status]

const IMAGING_BADGE: Record<ImagingStatus, BadgeStatus> = {
  pending: 'imaging-pending',
  verified: 'imaging-pending',
  uploaded: 'ai-processing',
  analyzed: 'ai-completed',
  failed: 'ai-failed',
}

export const imagingBadge = (status: ImagingStatus) => IMAGING_BADGE[status]

/** When radiology got the request: the order, or the doctor asking for a new image. */
export const waitingSince = (r: { requestedAt: string; retake?: { requestedAt: string } | null }) =>
  r.retake?.requestedAt ?? r.requestedAt

/** Newest time of a timeline event, or `null`. */
export const eventAt = (visit: Pick<Visit, 'timeline'>, key: TimelineEventKey) =>
  visit.timeline.findLast((e) => e.event === key)?.at ?? null

/** When the doctor opened the case after the AI result, or closed it. */
export function seenAtOf(visit: Visit): string | null {
  const review = eventAt(visit, 'review_started')
  const after = visit.prioritySetAt
  return review && (!after || review >= after) ? review : visit.completedAt
}

type Timed = {
  priority: Priority | null
  status: VisitStatus
  arrivalTime: string
  dueAt: string | null
  seenAt?: string | null
}

/**
 * Waiting Timer of a visit with a priority: counts down to `dueAt`, stops once the doctor saw the
 * patient ("Seen after 01:40"). `null` = no timer (no priority yet, or already closed).
 */
export function visitTimer(visit: Timed, now: number): { state: TimerState; label: string } | null {
  if (!visit.priority || !visit.dueAt || visit.status === 'cancelled') return null
  const arrived = Date.parse(visit.arrivalTime)
  if (visit.status === 'in_review' || visit.status === 'completed') {
    return visit.seenAt ? stoppedTimer((Date.parse(visit.seenAt) - arrived) / 1000) : null
  }
  return getTimer(
    (now - arrived) / 1000,
    (Date.parse(visit.dueAt) - now) / 1000,
    MAX_WAIT_MINUTES[visit.priority] * 60,
  )
}
