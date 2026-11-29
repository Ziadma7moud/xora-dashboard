import { AI_STATUSES, IMAGING_REQUEST_STATUSES } from '@/config/imaging'
import { PRIORITY_RANK } from '@/config/queue'
import { db, useDb } from '@/store/db'
import type { UploadAlert, Visit } from '@/types/models'
import { ApiError, mock } from './client'
import { isToday } from './visitFilters'
import { withPatient, type VisitWithPatient } from './visits'

/** A visit seen from Radiology: the patient plus who asked for the X-ray. */
export type ImagingRequest = VisitWithPatient & {
  /** Requesting doctor; falls back to the staff member who created the visit. */
  requestedBy: string | null
}

/** Filter chips on Imaging Requests (Figma 4032:10040). */
export type ImagingFilter = 'all' | 'critical' | 'urgent' | 'normal' | 'ai-failed'

export type ImagingListParams = { search?: string; filter?: ImagingFilter }

export type ImagingRequestList = {
  /** Requests matching the filter and search, in queue order. */
  rows: ImagingRequest[]
  /** Chip counts over every request (search does not change them). */
  counts: Record<ImagingFilter, number>
}

/** KPI cards on the Radiology dashboard (Figma 4030:9322). */
export type RadiologyStats = {
  pending: number
  /** Arrival of the longest-waiting pending request ("Oldest 18 min"). */
  oldestPendingAt: string | null
  criticalWaiting: number
  aiProcessing: number
  /** Visits whose X-rays were uploaded today ("Completed today · Images uploaded"). */
  uploadedToday: number
}

export type UploadAlertView = UploadAlert & { patientName: string }

/** "Upload & AI status" card: latest uploads with their AI stage, and unfinished uploads. */
export type UploadStatus = { recent: ImagingRequest[]; alerts: UploadAlertView[] }

const FILTERS: Record<ImagingFilter, (v: Visit) => boolean> = {
  all: () => true,
  critical: (v) => v.priority === 'critical',
  urgent: (v) => v.priority === 'urgent',
  normal: (v) => v.priority === 'normal',
  'ai-failed': (v) => v.status === 'ai-failed',
}

const isRequest = (v: Visit) => IMAGING_REQUEST_STATUSES.includes(v.status)
const isPending = (v: Visit) => v.status === 'imaging-pending'

/** "Sorted by priority, then waiting time": no priority yet comes last. */
const byPriorityThenWait = (a: Visit, b: Visit) =>
  (a.priority ? PRIORITY_RANK[a.priority] : 3) - (b.priority ? PRIORITY_RANK[b.priority] : 3) ||
  a.arrivedAt.localeCompare(b.arrivedAt)

export function toRequest(visit: Visit): ImagingRequest {
  const { staff } = db()
  const requester = staff.find((s) => s.id === (visit.assignedDoctorId ?? visit.createdBy))
  return { ...withPatient(visit), requestedBy: requester?.name ?? null }
}

function matches(request: ImagingRequest, search: string) {
  const q = search.trim().toLowerCase()
  return (
    !q || request.patient.name.toLowerCase().includes(q) || request.id.toLowerCase().includes(q)
  )
}

/** GET /imaging/requests?filter=&search= */
export function getImagingRequests({
  search = '',
  filter = 'all',
}: ImagingListParams = {}): Promise<ImagingRequestList> {
  return mock(() => {
    const requests = db().visits.filter(isRequest).sort(byPriorityThenWait)
    const counts = Object.fromEntries(
      (Object.keys(FILTERS) as ImagingFilter[]).map((f) => [f, requests.filter(FILTERS[f]).length]),
    ) as Record<ImagingFilter, number>
    return {
      rows: requests
        .filter(FILTERS[filter])
        .map(toRequest)
        .filter((r) => matches(r, search)),
      counts,
    }
  })
}

/** GET /imaging/stats */
export function getRadiologyStats(): Promise<RadiologyStats> {
  return mock(() => {
    const { visits } = db()
    const pending = visits.filter(isPending)
    return {
      pending: pending.length,
      oldestPendingAt: pending.map((v) => v.arrivedAt).sort()[0] ?? null,
      criticalWaiting: pending.filter((v) => v.priority === 'critical').length,
      aiProcessing: visits.filter((v) => v.status === 'ai-processing').length,
      uploadedToday: visits.filter((v) => isToday(v.uploadedAt)).length,
    }
  })
}

/** GET /imaging/requests/pending?limit= — the dashboard "Pending requests" card. */
export function getPendingImaging(limit = 5): Promise<ImagingRequest[]> {
  return mock(() =>
    db().visits.filter(isPending).sort(byPriorityThenWait).slice(0, limit).map(toRequest),
  )
}

/** GET /imaging/uploads/status?limit= */
export function getUploadStatus(limit = 3): Promise<UploadStatus> {
  return mock(() => {
    const { visits, uploadAlerts } = db()
    const recent = visits
      .filter((v) => AI_STATUSES.includes(v.status) && isToday(v.uploadedAt))
      .sort((a, b) => b.uploadedAt!.localeCompare(a.uploadedAt!))
      .slice(0, limit)
      .map(toRequest)
    const alerts = [...uploadAlerts]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((alert) => {
        const visit = visits.find((v) => v.id === alert.visitId)
        return visit ? { ...alert, patientName: withPatient(visit).patient.name } : null
      })
      .filter((a): a is UploadAlertView => a !== null)
    return { recent, alerts }
  })
}

/** DELETE /imaging/uploads/alerts/:id — the technician closes an "Upload interrupted" alert. */
export function dismissUploadAlert(id: string): Promise<void> {
  return mock(() => {
    if (!db().uploadAlerts.some((a) => a.id === id)) throw new ApiError('Alert not found.', 404)
    useDb.getState().update((d) => ({ uploadAlerts: d.uploadAlerts.filter((a) => a.id !== id) }))
  })
}
