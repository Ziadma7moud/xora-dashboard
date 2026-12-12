/** "Report mismatch" and "Escalate to admin". */
import { db } from '@/store/db'
import { notify, saveAnalysis, saveImaging } from './effects'
import { conflict, invalid, notFound, ok, route } from './router'
import { findImaging, findPatient, findVisit, toAnalysis, toImagingRequest } from './views'
import { logActivity } from './activity'

function reasonOf(body: unknown): string {
  const reason = (body as { reason?: string }).reason?.trim()
  if (!reason) throw invalid('reason required', { reason: 'required' })
  return reason
}

export const imagingProblemRoutes = [
  route('POST', '/imaging-requests/{id}/mismatch', ['radiographer'], ({ params, body, user }) => {
    const reason = reasonOf(body)
    const request = findImaging(params.id!)
    if (request.status !== 'pending' && request.status !== 'verified') {
      throw conflict('The X-ray is already uploaded')
    }
    if (request.hold) return ok(toImagingRequest(request))
    const held = saveImaging(request.id, {
      status: 'pending',
      verifiedAt: null,
      hold: { reason, reportedAt: new Date().toISOString(), reportedBy: user!.name },
    })
    const visit = findVisit(request.visitId)
    const message = {
      type: 'system' as const,
      title: 'Identity mismatch reported',
      body: `${findPatient(visit.patientId).fullName} · ${visit.visitCode}: radiology paused the imaging request. Reason: ${reason}`,
    }
    logActivity(
      user,
      'imaging',
      `Reported an identity mismatch on visit ${visit.visitCode}`,
      'failed',
    )
    notify({ role: 'receptionist' }, { ...message, link: `/visits/${visit.id}` })
    notify({ userId: request.requestedById }, { ...message, link: `/cases/${visit.id}` })
    return ok(toImagingRequest(held))
  }),

  route(
    'POST',
    '/imaging-requests/{id}/analysis/escalate',
    ['radiographer'],
    ({ params, body }) => {
      const reason = reasonOf(body)
      const request = findImaging(params.id!)
      const analysis = db().analyses.find((a) => a.imagingRequestId === request.id)
      if (!analysis) throw notFound('Analysis')
      if (analysis.status !== 'failed') throw conflict('Only a failed analysis can be escalated')
      if (analysis.escalatedAt) return ok(toAnalysis(analysis))
      const next = { ...analysis, escalatedAt: new Date().toISOString(), escalationReason: reason }
      saveAnalysis(next)
      const visit = findVisit(request.visitId)
      const message = { type: 'analysis_failed' as const, title: 'AI analysis escalated' }
      const said = `radiology escalated the failed AI analysis. Reason: ${reason}`
      notify(
        { userId: request.requestedById },
        {
          ...message,
          body: `${findPatient(visit.patientId).fullName} · ${visit.visitCode}: ${said}`,
          link: `/cases/${visit.id}`,
        },
      )
      // No patient name: the admin may not see patient data.
      notify({ role: 'admin' }, { ...message, body: `${visit.visitCode}: ${said}` })
      return ok(toAnalysis(next))
    },
  ),
]
