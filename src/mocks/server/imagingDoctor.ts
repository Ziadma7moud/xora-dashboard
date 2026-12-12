/** What the doctor asks radiology for after the X-ray was ordered: a reminder or a new image. */
import { isOpenStatus } from '@/lib/visit'
import type { NotificationType, View } from '@/types/domain'
import type { User } from '@/types/models'
import type { ImagingRow, VisitRow } from '../rows'
import { clearAnalysis, notify, saveImaging, saveVisit } from './effects'
import { conflict, invalid, ok, route } from './router'
import { findImaging, findPatient, findVisit, toImagingRequest } from './views'

/** The visit is open and no other doctor has it. */
export function checkOwnCase(request: ImagingRow, doctor: User): VisitRow {
  const visit = findVisit(request.visitId)
  if (!isOpenStatus(visit.status)) throw conflict('This visit is already closed')
  if (visit.assignedDoctorId && visit.assignedDoctorId !== doctor.id) {
    throw conflict('Another doctor already took this case')
  }
  return visit
}

export function tellRadiology(
  request: ImagingRow,
  { type, title, text }: { type: NotificationType; title: string; text: string },
) {
  const visit = findVisit(request.visitId)
  const { fullName } = findPatient(visit.patientId)
  notify(
    { role: 'radiographer' },
    {
      type,
      title,
      body: `${request.exam} for ${fullName} · ${visit.visitCode}: ${text}`,
      link: `/imaging-requests/${request.id}`,
    },
  )
}

const needsImages = (r: ImagingRow) => r.status === 'pending' || r.status === 'verified'

export const imagingDoctorRoutes = [
  // One reminder per upload round: asking again sends nothing.
  route('POST', '/imaging-requests/{id}/notify-radiology', ['doctor'], ({ params, user }) => {
    const request = findImaging(params.id!)
    if (!needsImages(request)) throw conflict('The X-ray is already uploaded')
    checkOwnCase(request, user!)
    if (request.remindedAt) return ok(toImagingRequest(request))
    tellRadiology(request, {
      type: 'system',
      title: 'X-ray reminder',
      text: `${user!.name} is waiting for the images.`,
    })
    return ok(toImagingRequest(saveImaging(request.id, { remindedAt: new Date().toISOString() })))
  }),

  // The old images stay until the new ones replace them; the AI result and its priority go now.
  route('POST', '/imaging-requests/{id}/new-image', ['doctor'], ({ params, body, user }) => {
    const { views = [], reason = '' } = body as { views?: View[]; reason?: string }
    const request = findImaging(params.id!)
    if (!views.length) throw invalid('Choose at least one view', { views: 'required' })
    if (!reason.trim()) throw invalid('reason required', { reason: 'required' })
    if (!views.every((v) => request.views.includes(v))) {
      throw invalid('This view was not requested', { views: 'invalid' })
    }
    if (needsImages(request)) throw conflict('Radiology has not uploaded this X-ray yet')
    const visit = checkOwnCase(request, user!)
    clearAnalysis(request)
    saveVisit(
      visit.id,
      { status: 'waiting_xray', assignedDoctorId: user!.id },
      { key: 'xray_requested', by: user!.name },
    )
    const retake = {
      views,
      reason: reason.trim(),
      requestedAt: new Date().toISOString(),
      requestedBy: user!.name,
    }
    const next = saveImaging(request.id, {
      status: 'pending',
      verifiedAt: null,
      remindedAt: null,
      retake,
    })
    tellRadiology(request, {
      type: 'system',
      title: 'New image requested',
      text: `${user!.name} asked for a new ${views.join(' and ')} view. Reason: ${retake.reason}`,
    })
    return ok(toImagingRequest(next))
  }),
]
