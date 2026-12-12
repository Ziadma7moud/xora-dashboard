/** One imaging request: order, verification, upload and AI analysis. */
import { eventAt } from '@/lib/visit'
import type {
  Analysis,
  ImagingRequest,
  ImagingRequestInput,
  TimelineEvent,
  XrayImage,
} from '@/types/models'
import type { Side, View } from '@/types/domain'
import { ApiError, request } from './client'
import { API_MODE } from './config'
import { getVisit } from './visits'

/**
 * The request pages: the request plus the visit's arrival, the time its X-rays were last uploaded
 * and its timeline (all on the visit).
 */
export type ImagingRequestDetails = ImagingRequest & {
  arrivalTime: string
  uploadedAt: string | null
  timeline: TimelineEvent[]
}

async function withArrival(r: ImagingRequest): Promise<ImagingRequestDetails> {
  const visit = await getVisit(r.visitId)
  return {
    ...r,
    arrivalTime: visit.arrivalTime,
    uploadedAt: eventAt(visit, 'xray_uploaded'),
    timeline: visit.timeline ?? [],
  }
}

/** GET /imaging-requests/{id} */
export async function getImagingRequest(id: string): Promise<ImagingRequestDetails> {
  return withArrival(await request<ImagingRequest>('GET', `/imaging-requests/${id}`))
}

/** POST /visits/{id}/imaging-requests — the doctor orders an X-ray (visit `waiting_xray`). */
export const createImagingRequest = (visitId: string, input: ImagingRequestInput) =>
  request<ImagingRequest>('POST', `/visits/${visitId}/imaging-requests`, { body: input })

/**
 * POST /imaging-requests/{id}/verify — the technician confirmed the checklist, so the values on
 * the request are sent back. 409 = they no longer match the record.
 */
export async function confirmPatientIdentity(
  r: ImagingRequestDetails,
): Promise<ImagingRequestDetails> {
  const body = {
    dateOfBirth: r.patient.dateOfBirth,
    visitCode: r.visitCode,
    bodyPart: r.bodyPart,
  }
  const verified = await request<ImagingRequest>('POST', `/imaging-requests/${r.id}/verify`, {
    body,
  })
  const { arrivalTime, uploadedAt, timeline } = r
  return { ...verified, arrivalTime, uploadedAt, timeline }
}

/**
 * POST /imaging-requests/{id}/mismatch — "Report mismatch" (Figma 4033:11758). The request goes
 * on hold, and reception and the requesting doctor are notified.
 */
export async function reportIdentityMismatch(
  r: ImagingRequestDetails,
  reason: string,
): Promise<ImagingRequestDetails> {
  const held = await request<ImagingRequest>('POST', `/imaging-requests/${r.id}/mismatch`, {
    body: { reason },
  })
  const { arrivalTime, uploadedAt, timeline } = r
  return { ...held, arrivalTime, uploadedAt, timeline }
}

/** What the technician adds to an image: both optional. */
export type ImageDetails = { side?: Side; technicianNote?: string }

/**
 * POST /imaging-requests/{id}/images (multipart) — one view, JPG or PNG, max 20 MB.
 * Uploading a view that already has an image replaces it. `signal` cancels the upload.
 */
export function uploadXray(
  imagingRequestId: string,
  view: View,
  image: File,
  signal?: AbortSignal,
  details: ImageDetails = {},
) {
  const body = new FormData()
  body.set('image', image)
  body.set('view', view)
  if (details.side) body.set('side', details.side)
  if (details.technicianNote) body.set('technicianNote', details.technicianNote)
  return request<XrayImage>('POST', `/imaging-requests/${imagingRequestId}/images`, {
    body,
    signal,
  })
}

/** DELETE /images/{id} — a wrong upload, only before the analysis starts. */
export const deleteImage = (id: string) => request('DELETE', `/images/${id}`)

/** PATCH /images/{id} */
export const markImageReviewed = (id: string, reviewedByDoctor = true) =>
  request<XrayImage>('PATCH', `/images/${id}`, { body: { reviewedByDoctor } })

/** POST /imaging-requests/{id}/notify-radiology — a reminder that the X-ray is still missing. */
export const notifyRadiology = (imagingRequestId: string) =>
  request<ImagingRequest>('POST', `/imaging-requests/${imagingRequestId}/notify-radiology`)

/**
 * POST /imaging-requests/{id}/new-image — these views must be taken again. The request goes back to
 * radiology; the AI result and its priority are cleared.
 */
export const requestNewImage = (
  imagingRequestId: string,
  input: { views: View[]; reason: string },
) =>
  request<ImagingRequest>('POST', `/imaging-requests/${imagingRequestId}/new-image`, {
    body: input,
  })

/** GET /imaging-requests/{id}/analysis */
export const getAnalysis = (imagingRequestId: string) =>
  request<Analysis>('GET', `/imaging-requests/${imagingRequestId}/analysis`)

/** POST /imaging-requests/{id}/analysis/retry — radiology, the admin, or the doctor of the case. */
export const retryAnalysis = (imagingRequestId: string) =>
  request<Analysis>('POST', `/imaging-requests/${imagingRequestId}/analysis/retry`)

/** AI Analysis Status. `analysis` is `null` when the request has no analysis record (404). */
export type AnalysisState = { analysis: Analysis | null; escalatedAt: string | null }

export async function getAnalysisState(imagingRequestId: string): Promise<AnalysisState> {
  try {
    const analysis = await getAnalysis(imagingRequestId)
    return { analysis, escalatedAt: analysis.escalatedAt ?? null }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { analysis: null, escalatedAt: null }
    }
    throw error
  }
}

/**
 * POST /imaging-requests/{id}/analysis/escalate — "Escalate to admin" (Figma 4413:47501).
 * Notifies the requesting doctor and the administrators.
 */
export const escalateAnalysis = (imagingRequestId: string, reason: string) =>
  request<Analysis>('POST', `/imaging-requests/${imagingRequestId}/analysis/escalate`, {
    body: { reason },
  })

/** GET /visits/{id}/images */
export const getVisitImages = (visitId: string) =>
  request<XrayImage[]>('GET', `/visits/${visitId}/images`)

/** The images of one request, out of all the images of its visit. */
export async function getRequestImages(
  r: Pick<ImagingRequest, 'id' | 'visitId'>,
): Promise<XrayImage[]> {
  return (await getVisitImages(r.visitId)).filter((image) => image.imagingRequestId === r.id)
}

/** The mock stores no image files, so in mock mode the screens keep their sample tiles. */
export const HAS_IMAGE_FILES = API_MODE === 'http'

export const imageSrc = (image: XrayImage | undefined) =>
  HAS_IMAGE_FILES ? image?.fileUrl : undefined

/** GET /visits/{id}/analysis */
export const getVisitAnalysis = (visitId: string) =>
  request<Analysis>('GET', `/visits/${visitId}/analysis`)
