import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert, Button, PageTitle } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import type { ForcedView } from '@/features/shared/dashboard/cardView'
import { useCurrentUser } from '@/features/shared/profile/useCurrentUser'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { cn } from '@/lib/cn'
import { formatTime } from '@/lib/dates'
import { radiologyPaths } from '../shared/requestText'
import { PendingRequestsCard } from './PendingRequestsCard'
import { RadiologyStats } from './RadiologyStats'
import { UploadStatusCard } from './UploadStatusCard'
import { useRadiologyDashboard } from './useRadiologyDashboard'

/** "Good morning, Omar" — the greeting follows the time of day. */
function greeting(name: string | undefined, hour = new Date().getHours()) {
  const part = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'
  const first = name?.replace(/^Dr\.\s+/, '').split(' ')[0]
  return first ? `Good ${part}, ${first}` : `Good ${part}`
}

/**
 * Radiology Technician › Dashboard (`/radiology`). Figma: Default 4030:9322, Loading 4030:9611,
 * Empty 4030:9910, Load error 4030:10147, Offline 4030:10378.
 * Demo keys: L loading · E load error · 0 empty · O offline · F next request fails.
 */
export function RadiologyDashboardPage() {
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const { data: user } = useCurrentUser()
  const [forced, setForced] = useState<ForcedView>(null)
  const [dismissed, setDismissed] = useState({ error: false, offline: false })
  const [lastOnline, setLastOnline] = useState(online)
  const dashboard = useRadiologyDashboard(forced)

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

  const lastData = dashboard.lastUpdatedAt
    ? `Showing last known data from ${formatTime(new Date(dashboard.lastUpdatedAt).toISOString())}. `
    : ''
  const showOffline = !online && !dismissed.offline
  const showError = online && dashboard.failed && !dismissed.error

  return (
    // Container queries: two columns need ~1060px of content (1440 design); narrower screens stack the cards.
    <div className="@container flex flex-col gap-4">
      <PageTitle
        title={greeting(user?.name)}
        subtitle="Imaging requests waiting for you and today’s upload and AI analysis status."
        actions={
          <Button
            size="action"
            iconEnd={<Plus className="size-5" aria-hidden />}
            onClick={() => navigate(radiologyPaths.requests)}
          >
            Open imaging requests
          </Button>
        }
      />

      {showOffline && (
        <Alert
          type="warning"
          title="You are offline"
          onDismiss={() => setDismissed((d) => ({ ...d, offline: true }))}
        >
          {lastData}Uploads are paused until you reconnect.
        </Alert>
      )}
      {showError && (
        <Alert
          type="error"
          prominent
          title="Could not load dashboard data"
          actionLabel="Retry"
          onAction={retry}
          onDismiss={() => setDismissed((d) => ({ ...d, error: true }))}
        >
          {lastData}Check your connection and try again.
        </Alert>
      )}

      <RadiologyStats view={dashboard.stats} />

      {/* Figma: both cards share a height, except "Load error" where the failed card stays short. */}
      <div
        className={cn(
          'grid grid-cols-1 gap-4 @min-[1060px]:grid-cols-[minmax(0,620fr)_minmax(0,448fr)]',
          dashboard.pending.kind === 'error' ? 'items-start' : 'items-stretch',
        )}
      >
        <PendingRequestsCard view={dashboard.pending} onRetry={retry} />
        <UploadStatusCard
          view={dashboard.uploads}
          onRetry={retry}
          onDismissAlert={dashboard.dismissAlert}
        />
      </div>
    </div>
  )
}
