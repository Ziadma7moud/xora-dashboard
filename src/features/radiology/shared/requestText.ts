import type { ImagingStatus, Side } from '@/types/domain'
import { formatTime } from '@/lib/dates'
import { waitingSince } from '@/lib/visit'
import type { ImagingRequest } from '@/types/models'

/** Radiology routes. */
export const radiologyPaths = {
  requests: '/radiology/requests',
  history: '/radiology/history',
  request: (id: string) => `/radiology/requests/${id}`,
  verify: (id: string) => `/radiology/requests/${id}/verify`,
  upload: (id: string) => `/radiology/requests/${id}/upload`,
  aiStatus: (id: string) => `/radiology/requests/${id}/ai`,
}

/** Still waiting for its images. */
export const needsImages = (status: ImagingStatus) => status === 'pending' || status === 'verified'

/** Where a request's row button goes: details while it needs images, AI status once uploaded. */
export function requestPath(request: Pick<ImagingRequest, 'id' | 'status'>): string {
  return needsImages(request.status)
    ? radiologyPaths.request(request.id)
    : radiologyPaths.aiStatus(request.id)
}

/**
 * Where an Imaging History row goes: an unfinished upload is finished first (a pending request
 * starts on its details page, a verified one on X-ray Upload); every other status shows the
 * analysis.
 */
export function historyPath(request: Pick<ImagingRequest, 'id' | 'status'>): string {
  return request.status === 'verified' ? radiologyPaths.upload(request.id) : requestPath(request)
}

/** Row button per status on Imaging Requests: Open / Status / Resolve. */
const ACTION_LABEL: Record<ImagingStatus, string> = {
  pending: 'Open',
  verified: 'Open',
  uploaded: 'Status',
  analyzed: 'Open',
  failed: 'Resolve',
}

export const actionLabel = (request: Pick<ImagingRequest, 'status'>) => ACTION_LABEL[request.status]

const SIDE_LABEL: Record<Side, string | null> = {
  left: 'Left',
  right: 'Right',
  bilateral: 'Bilateral',
  none: null,
}

export const sideOf = (r: Pick<ImagingRequest, 'side'>) => SIDE_LABEL[r.side]

/** "AP + Lateral" / "PA view" */
export const viewsOnly = (r: Pick<ImagingRequest, 'views'>) =>
  r.views.length === 1 ? `${r.views[0]} view` : r.views.join(' + ')

/** "AP + Lateral · Left" */
export function viewsText(r: ImagingRequest): string {
  const side = sideOf(r)
  return side ? `${viewsOnly(r)} · ${side}` : viewsOnly(r)
}

/** Dashboard short form: "AP + Lat" / "PA". */
export const shortViews = (r: Pick<ImagingRequest, 'views'>) =>
  r.views.join(' + ').replace('Lateral', 'Lat')

/** "Wrist X-ray · AP + Lat" */
export const examSummary = (r: ImagingRequest) => `${r.exam} · ${shortViews(r)}`

/** "PT-004182 · ER-2026-00418 · 35 y" */
export const visitLine = (r: ImagingRequest) =>
  `${r.patient.patientCode} · ${r.visitCode} · ${r.patient.age} y`

export const requestedAtText = (r: ImagingRequest) => `Requested ${formatTime(waitingSince(r))}`

/** Whole minutes since then ("18 min"). */
export const waitingMinutes = (r: ImagingRequest, now: number) =>
  Math.max(0, Math.floor((now - Date.parse(waitingSince(r))) / 60_000))

/** "Wrist X-ray · Left" (Record on file). */
export function examWithSide(r: ImagingRequest): string {
  const side = sideOf(r)
  return side ? `${r.exam} · ${side}` : r.exam
}

/** "Left wrist" — what the technician confirms on the checklist. */
export function bodySide(r: ImagingRequest): string {
  const part = r.exam.replace(/ X-ray$/, '').toLowerCase()
  const side = sideOf(r)
  return side ? `${side} ${part}` : part.charAt(0).toUpperCase() + part.slice(1)
}
