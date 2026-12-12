/** Doctor's X-ray order, verification, upload and AI analysis. */
import { waitingSince } from '@/lib/visit'
import { db, useDb } from '@/store/db'
import type { Side, View } from '@/types/domain'
import type { ImagingRequestInput, VerifyInput } from '@/types/models'
import { newId } from '../ids'
import type { ImagingRow, XrayImageRow } from '../rows'
import {
  AI_ANSWER_MS,
  clearAnalysis,
  notify,
  saveAnalysis,
  saveImaging,
  saveVisit,
} from './effects'
import { checkOwnCase, tellRadiology } from './imagingDoctor'
import {
  conflict,
  created,
  invalid,
  noContent,
  notFound,
  ok,
  paginate,
  requireFields,
  route,
} from './router'
import { findImaging, findPatient, findVisit, toAnalysis, toImagingRequest } from './views'
import { logActivity } from './activity'

/** JPG/PNG, max 20 MB. */
const MAX_IMAGE_BYTES = 20 * 1024 * 1024
const IMAGE_TYPES = ['image/jpeg', 'image/png']

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

const analysisOf = (imagingRequestId: string) => {
  const analysis = db().analyses.find((a) => a.imagingRequestId === imagingRequestId)
  if (!analysis) throw notFound('Analysis')
  return analysis
}

const imagesOfVisit = (visitId: string) => {
  const ids = db()
    .imagingRequests.filter((r) => r.visitId === visitId)
    .map((r) => r.id)
  return db().images.filter((i) => ids.includes(i.imagingRequestId))
}

const findImage = (id: string) => {
  const image = db().images.find((i) => i.id === id)
  if (!image) throw notFound('Image')
  return image
}

/** Last requested view uploaded: request `uploaded`, visit `ai_processing`, AI starts. */
function startAnalysis(request: ImagingRow, by: string) {
  saveImaging(request.id, { status: 'uploaded' })
  saveVisit(request.visitId, { status: 'ai_processing' }, { key: 'xray_uploaded', by })
  const now = Date.now()
  saveAnalysis({
    id: newId(),
    imagingRequestId: request.id,
    status: 'processing',
    suspicion: null,
    region: null,
    boxes: [],
    modelName: 'xora-fracture',
    modelVersion: '1.0',
    attempts: 1,
    startedAt: new Date(now).toISOString(),
    completedAt: null,
    error: null,
    answersAt: new Date(now + AI_ANSWER_MS).toISOString(),
  })
}

/**
 * A view can be replaced after the analysis started (Figma "AP replaced", 4268:43740) while the
 * case has not been taken for review: the visit is still `ai_processing` or `waiting_doctor`.
 */
function canReplace(request: ImagingRow) {
  const { status } = findVisit(request.visitId)
  return status === 'ai_processing' || status === 'waiting_doctor'
}

export const imagingRoutes = [
  route('POST', '/visits/{id}/imaging-requests', ['doctor'], ({ params, body, user }) => {
    const input = body as ImagingRequestInput
    requireFields(input, ['exam', 'bodyPart', 'side', 'views'])
    if (!input.views.length) throw invalid('Choose at least one view', { views: 'required' })
    const visit = findVisit(params.id!)
    const takenByOther = visit.assignedDoctorId && visit.assignedDoctorId !== user!.id
    if (takenByOther || !['registered', 'called', 'in_review'].includes(visit.status)) {
      throw conflict('An X-ray can only be ordered during the first exam')
    }
    if (visit.priority) throw conflict('This visit already has an AI result')
    const now = new Date().toISOString()
    const request: ImagingRow = {
      ...input,
      id: newId(),
      visitId: visit.id,
      status: 'pending',
      requestedById: user!.id,
      requestedAt: now,
      verifiedAt: null,
    }
    useDb.getState().update((d) => ({ imagingRequests: [...d.imagingRequests, request] }))
    saveVisit(
      visit.id,
      { status: 'waiting_xray', assignedDoctorId: user!.id },
      { key: 'xray_requested', by: user!.name },
    )
    const patient = findPatient(visit.patientId)
    notify(
      { role: 'radiographer' },
      {
        type: 'xray_requested',
        title: 'New imaging request',
        body: `${user!.name} requested a ${input.exam} for ${patient.fullName} · ${visit.visitCode}.`,
        link: `/imaging-requests/${request.id}`,
      },
    )
    return created(toImagingRequest(request))
  }),

  // Sorted by waiting time only: no priority exists before the AI result.
  route('GET', '/imaging-requests', ['radiographer'], ({ query, user }) => {
    const uploadedByMe = (r: ImagingRow) =>
      db().images.some((i) => i.imagingRequestId === r.id && i.uploadedBy === user!.name)
    // A case completed without the AI needs no retry any more.
    const doneWithoutAi = (r: ImagingRow) =>
      r.status === 'failed' && findVisit(r.visitId).status === 'completed'
    const rows = db()
      .imagingRequests.filter(
        (r) =>
          (!query.status || r.status === query.status) &&
          (query.uploadedBy === 'me' ? uploadedByMe(r) : !doneWithoutAi(r)),
      )
      .sort((a, b) => waitingSince(a).localeCompare(waitingSince(b)))
    return paginate(rows.map(toImagingRequest), query)
  }),

  route('GET', '/imaging-requests/{id}', ['radiographer', 'doctor'], ({ params }) =>
    ok(toImagingRequest(findImaging(params.id!))),
  ),

  route('POST', '/imaging-requests/{id}/verify', ['radiographer'], ({ params, body }) => {
    const input = body as VerifyInput
    requireFields(input, ['dateOfBirth', 'visitCode', 'bodyPart'])
    const request = findImaging(params.id!)
    if (request.status !== 'pending' && request.status !== 'verified') {
      throw conflict('The X-ray is already uploaded')
    }
    const visit = findVisit(request.visitId)
    const patient = findPatient(visit.patientId)
    if (
      input.dateOfBirth !== patient.dateOfBirth ||
      !same(input.visitCode, visit.visitCode) ||
      !same(input.bodyPart, request.bodyPart)
    ) {
      throw conflict('The details do not match this request')
    }
    return ok(
      toImagingRequest(
        saveImaging(request.id, {
          status: 'verified',
          verifiedAt: new Date().toISOString(),
          hold: null,
        }),
      ),
    )
  }),

  route('POST', '/imaging-requests/{id}/images', ['radiographer'], ({ params, body, user }) => {
    const request = findImaging(params.id!)
    if (request.status === 'pending') throw conflict('Verify the patient first')
    const form = body as FormData
    const file = form.get('image')
    const view = form.get('view') as View | null
    if (!(file instanceof File)) throw invalid('Image is required', { image: 'required' })
    if (!view || !request.views.includes(view)) {
      throw invalid('This view was not requested', { view: 'invalid' })
    }
    const replacing = request.status !== 'verified'
    if (replacing && !canReplace(request)) {
      throw conflict('The doctor already started the review')
    }
    if (!IMAGE_TYPES.includes(file.type)) {
      throw invalid('Only JPG or PNG images are accepted', { image: 'type' })
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw invalid('The image is larger than 20 MB', { image: 'size' })
    }
    const image: XrayImageRow = {
      id: newId(),
      imagingRequestId: request.id,
      view,
      fileName: file.name,
      fileUrl: `/uploads/xrays/${findVisit(request.visitId).visitCode}/${file.name}`,
      sizeBytes: file.size,
      uploadedBy: user!.name,
      uploadedAt: new Date().toISOString(),
      reviewedByDoctor: false,
      side: (form.get('side') as Side | null) ?? undefined,
      technicianNote: String(form.get('technicianNote') ?? '').trim() || undefined,
    }
    // A second upload of the same view replaces the first.
    useDb.getState().update((d) => ({
      images: [
        ...d.images.filter((i) => i.imagingRequestId !== request.id || i.view !== view),
        image,
      ],
    }))
    const uploaded = db().images.filter((i) => i.imagingRequestId === request.id)
    if (replacing) {
      clearAnalysis(request)
      startAnalysis(request, user!.name)
    } else {
      const left = request.retake?.views.filter((v) => v !== view) ?? []
      if (request.retake) {
        saveImaging(request.id, { retake: left.length ? { ...request.retake, views: left } : null })
      }
      if (!left.length && request.views.every((v) => uploaded.some((i) => i.view === v))) {
        startAnalysis(request, user!.name)
      }
    }
    logActivity(
      user,
      'imaging',
      `Uploaded the ${view} X-ray of visit ${findVisit(request.visitId).visitCode}`,
    )
    return created(image)
  }),

  route('GET', '/imaging-requests/{id}/analysis', ['radiographer', 'doctor'], ({ params }) => {
    const analysis = analysisOf(params.id!)
    // A seeded "processing" analysis starts its clock the first time someone watches it.
    if (analysis.status === 'processing' && !analysis.answersAt) {
      saveAnalysis({ ...analysis, answersAt: new Date(Date.now() + AI_ANSWER_MS).toISOString() })
    }
    return ok(toAnalysis(analysis))
  }),

  route(
    'POST',
    '/imaging-requests/{id}/analysis/retry',
    ['radiographer', 'admin', 'doctor'],
    ({ params, user }) => {
      const analysis = analysisOf(params.id!)
      if (analysis.status !== 'failed') throw conflict('Only a failed analysis can be retried')
      if (user!.role === 'doctor') checkOwnCase(findImaging(params.id!), user!)
      const now = Date.now()
      const next = {
        ...analysis,
        status: 'processing' as const,
        attempts: analysis.attempts + 1,
        startedAt: new Date(now).toISOString(),
        error: null,
        escalatedAt: null,
        escalationReason: null,
        answersAt: new Date(now + AI_ANSWER_MS).toISOString(),
      }
      saveAnalysis(next)
      const request = saveImaging(params.id!, { status: 'uploaded' })
      if (user!.role === 'doctor') {
        tellRadiology(request, {
          type: 'visit_stage_changed',
          title: 'AI analysis requested',
          text: `${user!.name} asked for a new AI analysis.`,
        })
      }
      return ok(toAnalysis(next))
    },
  ),

  route('PATCH', '/images/{id}', ['doctor'], ({ params, body }) => {
    const next = {
      ...findImage(params.id!),
      reviewedByDoctor: !!(body as { reviewedByDoctor: boolean }).reviewedByDoctor,
    }
    useDb.getState().update((d) => ({ images: d.images.map((i) => (i.id === next.id ? next : i)) }))
    return ok(next)
  }),

  route('DELETE', '/images/{id}', ['radiographer'], ({ params }) => {
    const image = findImage(params.id!)
    if (findImaging(image.imagingRequestId).status !== 'verified') {
      throw conflict('The analysis already started')
    }
    useDb.getState().update((d) => ({ images: d.images.filter((i) => i.id !== image.id) }))
    return noContent()
  }),

  route('GET', '/visits/{id}/images', ['doctor', 'radiographer'], ({ params }) =>
    ok(imagesOfVisit(findVisit(params.id!).id)),
  ),

  route('GET', '/visits/{id}/analysis', ['doctor'], ({ params }) => {
    const visit = findVisit(params.id!)
    const request = db()
      .imagingRequests.filter((r) => r.visitId === visit.id)
      .findLast((r) => db().analyses.some((a) => a.imagingRequestId === r.id))
    if (!request) throw notFound('Analysis')
    return ok(toAnalysis(analysisOf(request.id)))
  }),
]
