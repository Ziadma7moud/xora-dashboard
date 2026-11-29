import type { CaseStatus } from '@/types/domain'

/** Case / queue / AI status text (Figma "Status Badge"), also shown as plain text on Visit details. */
export const STATUS_LABEL: Record<CaseStatus, string> = {
  waiting: 'Waiting',
  called: 'Called',
  'being-reviewed': 'Being Reviewed',
  completed: 'Completed',
  'missing-information': 'Missing Information',
  'imaging-pending': 'Imaging Pending',
  'ai-processing': 'AI Processing',
  'ai-completed': 'AI Completed',
  'ai-failed': 'AI Failed',
  overdue: 'Overdue',
}
