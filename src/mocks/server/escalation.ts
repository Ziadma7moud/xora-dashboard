/**
 * Mock only — not in the API contract: "Escalate to admin" marks a failed analysis and notifies
 * the administrators. A retry (or a replaced image) clears the mark.
 */
import { ApiError } from '@/api/errors'
import { db } from '@/store/db'
import { notify, saveAnalysis } from './effects'
import { findImaging, findPatient, findVisit } from './views'

const analysisOf = (imagingRequestId: string) =>
  db().analyses.find((a) => a.imagingRequestId === imagingRequestId)

export const escalatedAtInMock = (imagingRequestId: string) =>
  analysisOf(imagingRequestId)?.escalatedAt ?? null

export async function escalateAnalysisInMock(imagingRequestId: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 600))
  const analysis = analysisOf(imagingRequestId)
  if (analysis?.status !== 'failed') {
    throw new ApiError('Only a failed analysis can be escalated', 409)
  }
  if (analysis.escalatedAt) return
  saveAnalysis({ ...analysis, escalatedAt: new Date().toISOString() })
  const visit = findVisit(findImaging(imagingRequestId).visitId)
  notify(
    { role: 'admin' },
    {
      type: 'analysis_failed',
      title: 'AI analysis escalated',
      body: `${findPatient(visit.patientId).fullName} · ${visit.visitCode}: the AI analysis failed and needs the system administrator.`,
    },
  )
}
