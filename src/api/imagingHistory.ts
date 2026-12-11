/** Imaging History: the requests this technician uploaded X-rays for. */
import { eventAt } from '@/lib/visit'
import type { ImagingStatus } from '@/types/domain'
import type { ImagingRequest, Visit, XrayImage } from '@/types/models'
import { requestAll } from './client'
import { getRequestImages } from './imagingRequest'
import { getVisit } from './visits'

/** The "AI status" column. */
export type HistoryState = 'completed' | 'processing' | 'failed' | 'missing' | 'reanalysis'

export type HistoryEntry = ImagingRequest & {
  /** When the X-rays were uploaded; a partial upload only has its verification time. */
  uploadedAt: string
  state: HistoryState
  /** For the file names. Empty if they could not be read; the row still shows. */
  images: XrayImage[]
}

/** The `status` query value behind a filter chip. "Reanalysis required" has none. */
export const HISTORY_STATUS: Partial<Record<HistoryState, ImagingStatus>> = {
  completed: 'analyzed',
  processing: 'uploaded',
  failed: 'failed',
  missing: 'verified',
}

/** Not every view is uploaded, so there is no analysis (AI Analysis Status "Missing information"). */
const isIncomplete = (status: ImagingStatus) => status === 'pending' || status === 'verified'

function stateOf(r: ImagingRequest, visit: Visit, uploadedAt: string): HistoryState {
  if (isIncomplete(r.status)) return 'missing'
  if (r.status === 'analyzed') return 'completed'
  if (r.status === 'failed') return 'failed'
  // An earlier AI result, a newer upload and no analysis record: the result was cleared.
  const analyzedAt = eventAt(visit, 'ai_completed')
  const cleared = !r.analysisStatus && !!analyzedAt && analyzedAt < uploadedAt
  return cleared ? 'reanalysis' : 'processing'
}

/** The upload time is on the visit timeline. */
async function toEntry(r: ImagingRequest): Promise<HistoryEntry> {
  const [visit, images] = await Promise.all([
    getVisit(r.visitId),
    getRequestImages(r).catch(() => []),
  ])
  const uploaded = isIncomplete(r.status) ? null : eventAt(visit, 'xray_uploaded')
  const uploadedAt = uploaded ?? r.verifiedAt ?? r.requestedAt
  return { ...r, uploadedAt, state: stateOf(r, visit, uploadedAt), images }
}

/** GET /imaging-requests?uploadedBy=me[&status=] — sorted by waiting time, longest first. */
export async function getImagingHistory(status?: ImagingStatus): Promise<HistoryEntry[]> {
  const requests = await requestAll<ImagingRequest>('/imaging-requests', {
    uploadedBy: 'me',
    ...(status && { status }),
  })
  return Promise.all(requests.map(toEntry))
}
