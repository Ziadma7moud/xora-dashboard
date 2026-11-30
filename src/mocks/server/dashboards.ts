import { daysAgo } from '@/lib/dates'
import { db } from '@/store/db'
import type { ImagingRow } from '../rows'
import { queueCounts, queueResponse } from './queueRules'
import { ok, route } from './router'
import { toImagingRequest, toNotification, toPatientSummary } from './views'

const uploadedAt = (r: ImagingRow) =>
  db()
    .images.filter((i) => i.imagingRequestId === r.id)
    .map((i) => i.uploadedAt)
    .sort()
    .at(-1)

export const dashboardRoutes = [
  route('GET', '/dashboard/reception', ['receptionist'], () =>
    ok({
      recentRegistrations: [...db().patients]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 4)
        .map(toPatientSummary),
      queueCounts: queueCounts(),
    }),
  ),

  route('GET', '/dashboard/radiology', ['radiographer'], ({ user }) => {
    const requests = db().imagingRequests
    return ok({
      pendingRequests: requests
        .filter((r) => r.status === 'pending' || r.status === 'verified')
        .sort((a, b) => a.requestedAt.localeCompare(b.requestedAt))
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
        .imagingRequests.filter((r) => r.status === 'analyzed')
        .map(toImagingRequest),
    })
  }),
]
