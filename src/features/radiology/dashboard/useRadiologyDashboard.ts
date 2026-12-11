import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getPendingImaging,
  getRadiologyStats,
  getUploadStatus,
  markNotificationRead,
  queryKeys,
  type RadiologyStats,
  type UploadStatus,
} from '@/api'
import { toView, type ForcedView } from '@/features/shared/dashboard/cardView'
import type { ImagingRequest } from '@/types/models'

const EMPTY_STATS: RadiologyStats = {
  pending: 0,
  oldestPendingAt: null,
  aiProcessing: 0,
  aiFailed: 0,
  uploadedToday: 0,
  averageAnalysisSeconds: null,
}

/**
 * The three reads behind the Radiology dashboard. Demo key E fails only the "Pending requests"
 * card, as in Figma "Dashboard / Load error" (4030:10147): the other figures keep their data.
 */
export function useRadiologyDashboard(forced: ForcedView) {
  const keys = queryKeys.imaging
  const queryClient = useQueryClient()
  const stats = useQuery({ queryKey: keys.stats(), queryFn: getRadiologyStats })
  const pending = useQuery({ queryKey: keys.pending(), queryFn: () => getPendingImaging(5) })
  const uploads = useQuery({ queryKey: keys.uploads(), queryFn: () => getUploadStatus(3) })
  const queries = [stats, pending, uploads]
  const others = forced === 'error' ? null : forced

  const dismiss = useMutation({
    // An upload alert is a notification: closing it marks it as read.
    mutationFn: markNotificationRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      return queryClient.invalidateQueries({ queryKey: keys.uploads() })
    },
  })

  return {
    stats: toView(stats, others, EMPTY_STATS),
    pending: toView<ImagingRequest[]>(pending, forced, []),
    uploads: toView<UploadStatus>(uploads, others, { recent: [], alerts: [] }),
    /** A read failed with nothing cached to fall back on. */
    failed: forced === 'error' || queries.some((q) => q.isError && q.data === undefined),
    /** Time of the newest successful read (0 = none yet). */
    lastUpdatedAt: Math.max(...queries.map((q) => q.dataUpdatedAt)),
    refetchAll: () => queries.forEach((q) => void q.refetch()),
    dismissAlert: (id: string) => dismiss.mutate(id),
  }
}
