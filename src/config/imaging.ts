import type { CaseStatus } from '@/types/domain'

/**
 * Visits on the Radiology "Imaging Requests" list (Figma 4032:10040): still waiting for images,
 * waiting for missing details, or with the AI. Once the AI is done the case moves on to the doctor.
 */
export const IMAGING_REQUEST_STATUSES: CaseStatus[] = [
  'imaging-pending',
  'missing-information',
  'ai-processing',
  'ai-failed',
]

/** AI stages shown on the dashboard "Upload & AI status" card. */
export const AI_STATUSES: CaseStatus[] = ['ai-processing', 'ai-completed', 'ai-failed']

/** Row button per status on Imaging Requests: Open / Status / Resolve / Review. */
export const REQUEST_ACTION_LABEL: Partial<Record<CaseStatus, string>> = {
  'imaging-pending': 'Open',
  'ai-processing': 'Status',
  'ai-failed': 'Resolve',
  'missing-information': 'Review',
}
