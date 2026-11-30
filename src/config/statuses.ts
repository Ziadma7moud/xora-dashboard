import type { BadgeStatus } from '@/types/domain'

/** Case / queue / AI status text (Figma "Status Badge"), also shown as plain text on Visit details. */
export const STATUS_LABEL: Record<BadgeStatus, string> = {
  waiting: 'Waiting',
  called: 'Called',
  'being-reviewed': 'Being Reviewed',
  completed: 'Completed',
  // Not drawn in Figma: the contract can cancel a visit.
  cancelled: 'Cancelled',
  'missing-information': 'Missing Information',
  'imaging-pending': 'Imaging Pending',
  'ai-processing': 'AI Processing',
  'ai-completed': 'AI Completed',
  'ai-failed': 'AI Failed',
  'reanalysis-required': 'Reanalysis required',
  overdue: 'Overdue',
}
