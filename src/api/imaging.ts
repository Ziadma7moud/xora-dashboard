/** Radiology reads. Nothing here has a priority: lists sort by waiting time only. */
import { eventAt, waitingSince } from '@/lib/visit'
import type { ImagingStatus } from '@/types/domain'
import type { AppNotification, ImagingRequest, RadiologyDashboard } from '@/types/models'
import { request, requestAll, requestPage } from './client'
import { getVisit } from './visits'

/** Filter chips on Imaging Requests. */
export type ImagingFilter = 'all' | 'ai-failed'

export type ImagingListParams = { search?: string; filter?: ImagingFilter }

export type ImagingRequestList = {
  /** Requests matching the filter and search, longest waiting first. */
  rows: ImagingRequest[]
  /** Chip counts over every request (search does not change them). */
  counts: Record<ImagingFilter, number>
}

/** KPI cards on the Radiology dashboard (Figma 4030:9322). */
export type RadiologyStats = {
  pending: number
  /** Order time of the longest-waiting pending request ("Oldest 18 min"). */
  oldestPendingAt: string | null
  aiProcessing: number
  /** Requests whose analysis failed ("AI failed · Retry or escalate"). */
  aiFailed: number
  /** Requests whose X-rays were uploaded today ("Completed today · Images uploaded"). */
  uploadedToday: number
  /** Average AI analysis time today; `null` when nothing was analysed. */
  averageAnalysisSeconds: number | null
}

export type RecentUpload = ImagingRequest & { uploadedAt: string | null }

/** "Upload & AI status" card: latest uploads with their AI stage, and unfinished uploads. */
export type UploadStatus = { recent: RecentUpload[]; alerts: AppNotification[] }

const FILTERS: Record<ImagingFilter, (r: ImagingRequest) => boolean> = {
  all: () => true,
  'ai-failed': (r) => r.status === 'failed',
}

function matches(r: ImagingRequest, search: string) {
  const q = search.trim().toLowerCase()
  return !q || r.patient.fullName.toLowerCase().includes(q) || r.visitCode.toLowerCase().includes(q)
}

/** GET /imaging-requests — analyzed requests have moved on to the doctor and are not listed. */
export async function getImagingRequests({
  search = '',
  filter = 'all',
}: ImagingListParams = {}): Promise<ImagingRequestList> {
  const requests = (await requestAll<ImagingRequest>('/imaging-requests'))
    .filter((r) => r.status !== 'analyzed')
    .sort((a, b) => waitingSince(a).localeCompare(waitingSince(b)))
  const count = (f: ImagingFilter) => requests.filter(FILTERS[f]).length
  return {
    rows: requests.filter(FILTERS[filter]).filter((r) => matches(r, search)),
    counts: { all: count('all'), 'ai-failed': count('ai-failed') },
  }
}

/** GET /dashboard/radiology */
const getDashboard = () => request<RadiologyDashboard>('GET', '/dashboard/radiology')

export async function getRadiologyStats(): Promise<RadiologyStats> {
  const countOf = async (status: ImagingStatus) =>
    (await requestPage<ImagingRequest>('/imaging-requests', { status, limit: 1 })).meta.total
  const [dashboard, aiProcessing, aiFailed] = await Promise.all([
    getDashboard(),
    countOf('uploaded'),
    countOf('failed'),
  ])
  return {
    pending: dashboard.pendingRequests.length,
    oldestPendingAt: dashboard.pendingRequests.map(waitingSince).sort()[0] ?? null,
    aiProcessing,
    aiFailed,
    uploadedToday: dashboard.recentUploads.length,
    averageAnalysisSeconds: dashboard.averageAnalysisSeconds ?? null,
  }
}

/** The dashboard "Pending requests" card. */
export async function getPendingImaging(limit = 5): Promise<ImagingRequest[]> {
  return (await getDashboard()).pendingRequests.slice(0, limit)
}

export async function getUploadStatus(limit = 3): Promise<UploadStatus> {
  const { recentUploads, alerts } = await getDashboard()
  // The upload time is on the visit timeline.
  const recent = await Promise.all(
    recentUploads.slice(0, limit).map(async (r) => ({
      ...r,
      uploadedAt: eventAt(await getVisit(r.visitId), 'xray_uploaded'),
    })),
  )
  return { recent, alerts }
}
