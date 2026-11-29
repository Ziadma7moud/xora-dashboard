import type { ImagingRequest } from '@/api'
import { REQUEST_ACTION_LABEL } from '@/config/imaging'
import { MAX_WAIT_SECONDS } from '@/config/queue'
import { formatTime } from '@/lib/dates'
import { ageOf } from '@/lib/patientRecord'

/** Radiology routes. Upload and AI status pages are built in later batches. */
export const radiologyPaths = {
  requests: '/radiology/requests',
  history: '/radiology/history',
  request: (visitId: string) => `/radiology/requests/${visitId}`,
  verify: (visitId: string) => `/radiology/requests/${visitId}/verify`,
  upload: (visitId: string) => `/radiology/requests/${visitId}/upload`,
  aiStatus: (visitId: string) => `/radiology/requests/${visitId}/ai`,
}

/**
 * Where a request's row button goes: details while it still needs an image (new, or paused after
 * an identity mismatch), AI status once uploaded.
 */
export function requestPath(request: Pick<ImagingRequest, 'id' | 'status'>): string {
  return request.status === 'imaging-pending' || request.status === 'missing-information'
    ? radiologyPaths.request(request.id)
    : radiologyPaths.aiStatus(request.id)
}

export const actionLabel = (request: Pick<ImagingRequest, 'status'>) =>
  REQUEST_ACTION_LABEL[request.status] ?? 'Open'

/** "ER-2026-00418 · 35 y" */
export const visitLine = (r: ImagingRequest) => `${r.id} · ${ageOf(r.patient.dateOfBirth)} y`

/** Missing exam details (visits created at Reception) show a dash, as elsewhere in the app. */
export const examName = (r: ImagingRequest) => r.exam ?? '—'
export const viewsText = (r: ImagingRequest) => r.views ?? '—'

/** Dashboard short form: "AP + Lateral · Left" → "AP + Lat", "PA view · Right" → "PA". */
export function shortViews(views?: string): string {
  if (!views) return ''
  return views.split(' · ')[0]!.replace(' view', '').replace('Lateral', 'Lat')
}

/** "Wrist X-ray · AP + Lat" */
export function examSummary(r: ImagingRequest): string {
  const views = shortViews(r.views)
  return r.exam ? (views ? `${r.exam} · ${views}` : r.exam) : '—'
}

export const requestedAtText = (r: ImagingRequest) => `Requested ${formatTime(r.arrivedAt)}`

/** Whole minutes since the request arrived ("18 min"). */
export const waitingMinutes = (r: ImagingRequest, now: number) =>
  Math.max(0, Math.floor((now - Date.parse(r.arrivedAt)) / 60_000))

/** Past the maximum wait for its priority — shown in red. */
export const isOverdue = (r: ImagingRequest, now: number) =>
  !!r.priority && (now - Date.parse(r.arrivedAt)) / 1000 > MAX_WAIT_SECONDS[r.priority]

/** "AP + Lateral · Left" → views "AP + Lateral", side "Left". */
export const viewsOnly = (views?: string) => views?.split(' · ')[0] || '—'
export const sideOf = (views?: string) => views?.split(' · ')[1] ?? null

/** "Wrist X-ray · Left" (Record on file). */
export function examWithSide(r: ImagingRequest): string {
  const side = sideOf(r.views)
  return r.exam ? (side ? `${r.exam} · ${side}` : r.exam) : '—'
}

/** "Left wrist" — what the technician confirms on the checklist. */
export function bodySide(r: ImagingRequest): string {
  const part = r.exam?.replace(/ X-ray$/, '').toLowerCase()
  const side = sideOf(r.views)
  if (!part) return '—'
  return side ? `${side} ${part}` : part.charAt(0).toUpperCase() + part.slice(1)
}
