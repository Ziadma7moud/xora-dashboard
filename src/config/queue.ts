import type { Priority, VisitStatus } from '@/types/domain'

/**
 * Priority rules of the API contract (`settings` in `docs/api/openapi.yaml`). Only the AI sets a
 * priority (a failed AI leaves the default, `AI_UNAVAILABLE_PRIORITY`): the suspicion percent at or above which a visit becomes critical / urgent.
 */
export const PRIORITY_THRESHOLDS = { critical: 70, urgent: 40 } as const

/**
 * Maximum wait per priority, in minutes, counted from the AI result (`dueAt`). A critical patient
 * needs a doctor at once, but counts as overdue only after 5 minutes.
 */
export const MAX_WAIT_MINUTES: Record<Priority, number> = {
  critical: 5,
  urgent: 15,
  normal: 30,
}

/** The AI failed: the patient still goes to the doctor, with this priority until a retry answers. */
export const AI_UNAVAILABLE_PRIORITY: Priority = 'urgent'

/** After this many critical cases in a row are taken, the longest-waiting patient is next. */
export const FAIRNESS_QUOTA = 3

export const PRIORITY_RANK: Record<Priority, number> = { critical: 0, urgent: 1, normal: 2 }

/** Every status of a visit that is still open — the patient is "in the active queue". */
export const OPEN_STATUSES: VisitStatus[] = [
  'registered',
  'waiting_xray',
  'ai_processing',
  'waiting_doctor',
  'called',
  'in_review',
]

/** With a priority, these visits are listed as "Ready for the doctor". */
export const READY_STATUSES: VisitStatus[] = ['waiting_doctor', 'called', 'in_review']

/** How often the Priority Queue page asks for the latest order and waiting times. */
export const QUEUE_REFRESH_MS = 15_000
