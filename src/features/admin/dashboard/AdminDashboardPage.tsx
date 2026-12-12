import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert, Button, PageTitle } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import type { CardView, ForcedView } from '@/features/shared/dashboard/cardView'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { formatTime } from '@/lib/dates'
import type { Role } from '@/types/domain'
import { adminPaths } from '../shared/adminText'
import { AdminStats } from './AdminStats'
import { RecentActivityCard } from './RecentActivityCard'
import { StaffByRoleCard } from './StaffByRoleCard'
import { SystemAlertsCard } from './SystemAlertsCard'
import { useAdminDashboard } from './useAdminDashboard'

/** A card's view of one part of the dashboard data. */
function part<T, U>(view: CardView<T>, pick: (data: T) => U): CardView<U> {
  return view.kind === 'ready' ? { kind: 'ready', data: pick(view.data) } : view
}

/**
 * Admin › Dashboard "System overview" (`/admin`). Figma: Default 4045:23181, Loading 4045:23475,
 * Load error 4045:23765, No alerts 4045:24019, Offline 4237:39315.
 * Demo keys: L loading · E load error · 0 no alerts · O offline · F next request fails.
 */
export function AdminDashboardPage() {
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const [forced, setForced] = useState<ForcedView>(null)
  const [dismissed, setDismissed] = useState({ error: false, offline: false })
  const [lastOnline, setLastOnline] = useState(online)
  const dashboard = useAdminDashboard(forced)

  // Connection changed: show the offline banner again the next time it drops.
  if (online !== lastOnline) {
    setLastOnline(online)
    setDismissed((d) => ({ ...d, offline: false }))
  }

  const toggle = (view: Exclude<ForcedView, null>) => setForced((v) => (v === view ? null : view))
  useDemoKeys({
    L: () => toggle('loading'),
    E: () => toggle('error'),
    '0': () => toggle('empty'),
    O: () => useDemoStore.getState().toggleOffline(),
    F: () => useDemoStore.getState().armFailure(),
  })

  const retry = () => {
    setForced(null)
    setDismissed((d) => ({ ...d, error: false }))
    dashboard.refetchAll()
  }

  const showOffline = !online && !dismissed.offline
  const showError = online && dashboard.failed && !dismissed.error
  const lastKnown = dashboard.lastUpdatedAt
    ? `Showing last known data from ${formatTime(new Date(dashboard.lastUpdatedAt).toISOString())}. `
    : ''

  return (
    // Container queries: two columns need ~1060px of content (1440 design); narrower screens stack.
    <div className="@container flex flex-col gap-4">
      <PageTitle
        title="System overview"
        subtitle="Staff accounts, system alerts and today’s activity."
        actions={
          <Button
            size="action"
            iconEnd={<Plus className="size-5" aria-hidden />}
            onClick={() => navigate(adminPaths.newUser)}
          >
            Add staff member
          </Button>
        }
      />

      {showOffline && (
        <Alert
          type="warning"
          title="You are offline"
          onDismiss={() => setDismissed((d) => ({ ...d, offline: true }))}
        >
          {lastKnown}Changes cannot be saved until you reconnect.
        </Alert>
      )}
      {showError && (
        <Alert
          type="error"
          prominent
          title="Could not load system data"
          actionLabel="Retry"
          onAction={retry}
          onDismiss={() => setDismissed((d) => ({ ...d, error: true }))}
        >
          Check your connection and try again.
        </Alert>
      )}

      <AdminStats view={dashboard.view} invited={dashboard.invited} />

      <div className="grid grid-cols-1 items-start gap-4 @min-[1060px]:grid-cols-[minmax(0,560fr)_minmax(0,508fr)]">
        <SystemAlertsCard
          view={part(dashboard.view, (d) => d.alerts)}
          onRetry={retry}
          onDismiss={dashboard.dismissAlert}
        />
        <StaffByRoleCard
          view={part<{ staffByRole: Record<Role, number> }, Record<Role, number>>(
            dashboard.view,
            (d) => d.staffByRole,
          )}
          invited={dashboard.invited}
          onRetry={retry}
        />
      </div>

      <RecentActivityCard view={part(dashboard.view, (d) => d.recentActivity)} onRetry={retry} />
    </div>
  )
}
