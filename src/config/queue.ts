import type { CaseStatus, Priority } from '@/types/domain'

/**
 * Maximum allowed wait per priority, in seconds. Figma "Priority Badge" note:
 * Critical = see the doctor immediately, Urgent ≈ 10–15 min, Normal ≈ 30 min.
 * The exact Critical limit is not given in Figma (assumed 5 min).
 */
export const MAX_WAIT_SECONDS: Record<Priority, number> = {
  critical: 5 * 60,
  urgent: 15 * 60,
  normal: 30 * 60,
}

/** Visits that have a priority and wait for (or are with) the doctor — "Ready for the doctor". */
export const READY_FOR_DOCTOR: CaseStatus[] = ['waiting', 'called', 'being-reviewed', 'overdue']

/** Every status of a visit that is still open — the patient is "in the active queue". */
export const ACTIVE_VISIT: CaseStatus[] = [
  'waiting',
  'called',
  'being-reviewed',
  'missing-information',
  'imaging-pending',
  'ai-processing',
  'ai-completed',
  'ai-failed',
  'overdue',
]

export const PRIORITY_RANK: Record<Priority, number> = { critical: 0, urgent: 1, normal: 2 }

/**
 * Fairness rule (Figma "Priority queue / Fairness rule applied" 2558:49226): after this many
 * critical cases in a row were seen by the doctor, the longest-waiting patient is called next.
 * The Queue Item note says the number is "not defined yet"; the Fairness banner says 3.
 */
export const FAIRNESS_CRITICAL_STREAK = 3

/** How often the Priority Queue page asks for the latest order and waiting times. */
export const QUEUE_REFRESH_MS = 15_000
