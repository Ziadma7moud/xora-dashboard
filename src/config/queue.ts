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
