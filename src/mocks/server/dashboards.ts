import { READY_STATUSES } from '@/config/queue'
import { cairoMidnight, daysAgo } from '@/lib/dates'
import { waitingSince } from '@/lib/visit'
import { db } from '@/store/db'
import type { ImagingRow } from '../rows'
import { queueCounts, queueResponse } from './queueRules'
import { ok, route } from './router'
import { findVisit, toImagingRequest, toNotification, toPatientSummary } from './views'

const uploadedAt = (r: ImagingRow) =>
  db()
    .images.filter((i) => i.imagingRequestId === r.id)
    .map((i) => i.uploadedAt)
    .sort()
    .at(-1)

/** Average length of today's analyses, in seconds; `null` when there is none. */
function averageAnalysisSeconds() {
  const since = cairoMidnight()
  const lengths = db().analyses.flatMap((a) =>
    a.status === 'completed' && a.completedAt && a.completedAt >= since
      ? [(Date.parse(a.completedAt) - Date.parse(a.startedAt)) / 1000]
      : [],
  )
  if (!lengths.length) return null
  return Math.round(lengths.reduce((sum, s) => sum + s, 0) / lengths.length)
}

export const dashboardRoutes = [
  route('GET', '/dashboard/reception', ['receptionist'], () => {
    const todaySince = cairoMidnight()
    return ok({
      recentRegistrations: [...db().patients]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 4)
        .map(toPatientSummary),
      queueCounts: queueCounts(),
      todaySince,
      registeredToday: db().patients.filter((p) => p.createdAt >= todaySince).length,
    })
  }),

  route('GET', '/dashboard/radiology', ['radiographer'], ({ user }) => {
    const requests = db().imagingRequests
    return ok({
      averageAnalysisSeconds: averageAnalysisSeconds(),
      pendingRequests: requests
        .filter((r) => r.status === 'pending' || r.status === 'verified')
        .sort((a, b) => waitingSince(a).localeCompare(waitingSince(b)))
        .map(toImagingRequest),
      // Today's uploads, newest first.
      recentUploads: requests
        .filter((r) => {
          const at = uploadedAt(r)
          return !!at && daysAgo(at) === 0
        })
        .sort((a, b) => uploadedAt(b)!.localeCompare(uploadedAt(a)!))
        .map(toImagingRequest),
      // Unfinished uploads waiting for the technician.
      alerts: db()
        .notifications.filter(
          (n) =>
            n.userId === user!.id &&
            !n.read &&
            n.type === 'system' &&
            n.link?.startsWith('/imaging-requests/'),
        )
        .map(toNotification),
    })
  }),

  route('GET', '/dashboard/doctor', ['doctor'], () => {
    const queue = queueResponse('ready')
    return ok({
      queueTop: queue.items.slice(0, 5),
      readyForReview: queue.counts.ready,
      pendingReviews: db()
        .imagingRequests.filter(
          // X-rays to review in a case that is still open; after an AI failure, without the AI.
          (r) =>
            (r.status === 'analyzed' || r.status === 'failed') &&
            READY_STATUSES.includes(findVisit(r.visitId).status),
        )
        .map(toImagingRequest),
    })
  }),
]
