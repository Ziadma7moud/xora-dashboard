import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert, Button, PageTitle } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { formatTime } from '@/lib/dates'
import { DashboardStats } from './DashboardStats'
import { PendingTasksCard } from './PendingTasksCard'
import { PriorityQueueCard } from './PriorityQueueCard'
import { RecentRegistrationsCard } from './RecentRegistrationsCard'
import { useReceptionDashboard, type ForcedView } from './useReceptionDashboard'

/**
 * Receptionist › Dashboard. Figma: Default 2295:20700, Loading 2479:21762, Empty 2479:22104,
 * load error 2480:23324, Offline 2479:22788.
 */
export function ReceptionDashboardPage() {
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const [forced, setForced] = useState<ForcedView>(null)
  const [dismissed, setDismissed] = useState<{ error: boolean; offline: boolean }>({
    error: false,
    offline: false,
  })
  const [lastOnline, setLastOnline] = useState(online)
  const dashboard = useReceptionDashboard(forced)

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

  return (
    // Container queries: two columns need ~1060px of content (1440 design); narrower screens stack the cards.
    <div className="@container flex flex-col">
      <PageTitle
        title="Welcome back!"
        subtitle="Here's an overview of today's emergency department activity."
        actions={
          <Button
            size="action"
            iconEnd={<Plus className="size-5" aria-hidden />}
            onClick={() => navigate('/reception/patients/new')}
          >
            Register new patient
          </Button>
        }
      />

      <div className="mt-7 flex flex-col gap-4">
        {showOffline && (
          <Alert
            type="warning"
            title="You are offline"
            className="-mt-4"
            onDismiss={() => setDismissed((d) => ({ ...d, offline: true }))}
          >
            {dashboard.lastUpdatedAt
              ? `Showing the last data received at ${formatTime(new Date(dashboard.lastUpdatedAt).toISOString())}. `
              : ''}
            Changes cannot be saved until you reconnect.
          </Alert>
        )}
        {showError && (
          <Alert
            type="error"
            prominent
            title="Some dashboard data could not be loaded"
            actionLabel="Retry"
            onAction={retry}
            onDismiss={() => setDismissed((d) => ({ ...d, error: true }))}
            className="mb-2"
          >
            Check your connection and try again. Figures marked “Unavailable” may be out of date.
          </Alert>
        )}

        <DashboardStats view={dashboard.stats} />

        <div className="grid grid-cols-1 items-start gap-x-5 gap-y-4 @min-[1060px]:grid-cols-[minmax(0,540fr)_minmax(0,524fr)]">
          <div className="flex flex-col gap-4">
            <RecentRegistrationsCard view={dashboard.recent} onRetry={retry} />
            <PendingTasksCard view={dashboard.tasks} />
          </div>
          <PriorityQueueCard view={dashboard.queue} onRetry={retry} />
        </div>
      </div>
    </div>
  )
}
