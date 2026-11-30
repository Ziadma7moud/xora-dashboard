import type { TimelineEvent, TimelineEventKey } from '@/types/models'

const LABELS: Record<TimelineEventKey, string> = {
  registered: 'Patient registered',
  visit_created: 'Visit created',
  first_exam: 'First exam',
  xray_requested: 'X-ray requested',
  xray_uploaded: 'X-ray uploaded by radiology',
  ai_completed: 'Priority assigned',
  ai_failed: 'AI analysis failed',
  assigned: 'Doctor took the case',
  review_started: 'Review started',
  diagnosis_saved: 'Diagnosis saved',
  report_saved: 'Report saved',
  completed: 'Visit completed',
  cancelled: 'Visit cancelled',
}

/** Actor shown for events the system produces ("Priority assigned · By the system"). */
export const SYSTEM = 'the system'

export const timelineEvent = (event: TimelineEventKey, at: string, by?: string): TimelineEvent => ({
  event,
  label: LABELS[event],
  at,
  by,
})
