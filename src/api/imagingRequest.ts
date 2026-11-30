/** One imaging request: order, verification, upload and AI analysis. */
import { eventAt } from '@/lib/visit'
import { reportMismatchInMock } from '@/mocks/server/mismatch'
import type { Analysis, ImagingRequest, ImagingRequestInput, XrayImage } from '@/types/models'
import type { View } from '@/types/domain'
import { ApiError, request } from './client'
import { API_MODE } from './config'
import { getVisit } from './visits'

/**
 * Imaging Request Details / Patient Verification / X-ray Upload: the request plus the visit's
 * arrival and the time its X-rays were last uploaded (both on the visit).
 */
export type ImagingRequestDetails = ImagingRequest & {
  arrivalTime: string
  uploadedAt: string | null
}

async function withArrival(r: ImagingRequest): Promise<ImagingRequestDetails> {
  const visit = await getVisit(r.visitId)
  return { ...r, arrivalTime: visit.arrivalTime, uploadedAt: eventAt(visit, 'xray_uploaded') }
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
  return { ...verified, arrivalTime: r.arrivalTime, uploadedAt: r.uploadedAt }
}

/**
 * "Report mismatch" (Figma 4033:11758). The contract has no endpoint for it yet
 * (docs/figma-issues.md), so only the mock can notify reception and the doctor.
 */
export async function reportIdentityMismatch(id: string): Promise<void> {
  if (API_MODE === 'http') {
    throw new ApiError('Reporting a mismatch is not part of the API yet.', 501)
  }
  await reportMismatchInMock(id)
}

/**
 * POST /imaging-requests/{id}/images (multipart) — one view, JPG or PNG, max 20 MB.
 * Uploading a view that already has an image replaces it. `signal` cancels the upload.
 */
export function uploadXray(
  imagingRequestId: string,
  view: View,
  image: File,
  signal?: AbortSignal,
) {
  const body = new FormData()
  body.set('image', image)
  body.set('view', view)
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

/** GET /imaging-requests/{id}/analysis */
export const getAnalysis = (imagingRequestId: string) =>
  request<Analysis>('GET', `/imaging-requests/${imagingRequestId}/analysis`)

/** POST /imaging-requests/{id}/analysis/retry */
export const retryAnalysis = (imagingRequestId: string) =>
  request<Analysis>('POST', `/imaging-requests/${imagingRequestId}/analysis/retry`)

/** GET /visits/{id}/images */
export const getVisitImages = (visitId: string) =>
  request<XrayImage[]>('GET', `/visits/${visitId}/images`)

/** GET /visits/{id}/analysis */
export const getVisitAnalysis = (visitId: string) =>
  request<Analysis>('GET', `/visits/${visitId}/analysis`)
