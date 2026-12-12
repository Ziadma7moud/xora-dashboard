import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getAdminDashboard, getStaffPage, markNotificationRead, queryKeys } from '@/api'
import { toView, type CardView, type ForcedView } from '@/features/shared/dashboard/cardView'
import type { AdminDashboard } from '@/types/models'

const EMPTY: AdminDashboard = {
  alerts: [],
  staffByRole: { doctor: 0, receptionist: 0, radiographer: 0, admin: 0 },
  recentActivity: [],
  lockedAccounts: 0,
}

/** The reads behind the Admin dashboard: `GET /dashboard/admin` and the invited-staff count. */
export function useAdminDashboard(forced: ForcedView) {
  const queryClient = useQueryClient()
  const dashboard = useQuery({
    queryKey: queryKeys.admin.dashboard(),
    queryFn: getAdminDashboard,
  })
  // Pending invites: the staff list filtered by status, only its total is read.
  const invited = useQuery({
    queryKey: queryKeys.admin.staffList({ status: 'invited', limit: 1 }),
    queryFn: () => getStaffPage({ status: 'invited', limit: 1 }),
  })

  const dismiss = useMutation({
    // A system alert is a notification: closing it marks it as read.
    mutationFn: markNotificationRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      return queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard() })
    },
  })

  const base = toView(dashboard, forced === 'empty' ? null : forced, EMPTY)
  // "No alerts" (key 0) empties only the alerts; the other figures keep their data.
  const view: CardView<AdminDashboard> =
    forced === 'empty' && base.kind === 'ready'
      ? { kind: 'ready', data: { ...base.data, alerts: [] } }
      : base
  return {
    view,
    invited: forced === 'loading' ? undefined : invited.data?.meta.total,
    failed: forced === 'error' || (dashboard.isError && dashboard.data === undefined),
    lastUpdatedAt: dashboard.dataUpdatedAt,
    refetchAll: () => {
      void dashboard.refetch()
      void invited.refetch()
    },
    dismissAlert: (id: string) => dismiss.mutate(id),
  }
}
