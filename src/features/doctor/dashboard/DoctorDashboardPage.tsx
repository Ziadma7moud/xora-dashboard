import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert, Button, PageTitle } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import type { ForcedView } from '@/features/shared/dashboard/cardView'
import { useCurrentUser } from '@/features/shared/profile/useCurrentUser'
import { useNow } from '@/hooks/useNow'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { formatTime } from '@/lib/dates'
import { dashboardOverdue } from '../shared/overdue'
import { CompletedAlert } from '../shared/CompletedAlert'
import { doctorPaths } from '../shared/caseText'
import { DoctorStatCards } from './DoctorStatCards'
import { PendingReviewsCard } from './PendingReviewsCard'
import { ReadyQueueCard } from './ReadyQueueCard'
import { useDoctorDashboard } from './useDoctorDashboard'

/** "Good morning, Dr. Karim" — the greeting follows the time of day. */
function greeting(name: string | undefined, hour = new Date().getHours()) {
  const part = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'
  const first = name?.replace(/^Dr\.\s+/, '').split(' ')[0]
  return first ? `Good ${part}, Dr. ${first}` : `Good ${part}`
}

type Banner = 'offline' | 'error' | 'overdue'

/**
 * Doctor › Dashboard (`/doctor`). Figma: Default 4039:15691, Loading, Empty, Load error, Offline
 * (see `docs/figma-index.md`).
 * Demo keys: L loading · E load error · 0 empty · O offline · F next request fails ·
 * A show the overdue alert again.
 */
export function DoctorDashboardPage() {
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const liveNow = useNow()
  const { data: user } = useCurrentUser()
  const [forced, setForced] = useState<ForcedView>(null)
  const [dismissed, setDismissed] = useState<Set<Banner>>(new Set())
  const [lastOnline, setLastOnline] = useState(online)
  const dashboard = useDoctorDashboard(user?.name, forced)

  const undismiss = (b: Banner) => setDismissed((d) => new Set([...d].filter((x) => x !== b)))
  const dismiss = (b: Banner) => () => setDismissed((d) => new Set(d).add(b))
  // Connection changed: show the offline banner again the next time it drops.
  if (online !== lastOnline) {
    setLastOnline(online)
    undismiss('offline')
  }

  const toggle = (view: Exclude<ForcedView, null>) => setForced((v) => (v === view ? null : view))
  useDemoKeys({
    L: () => toggle('loading'),
    E: () => toggle('error'),
    '0': () => toggle('empty'),
    O: () => useDemoStore.getState().toggleOffline(),
    F: () => useDemoStore.getState().armFailure(),
    A: () => undismiss('overdue'),
  })

  const retry = () => {
    setForced(null)
    undismiss('error')
    dashboard.refetchAll()
  }

  const updatedAt = dashboard.lastUpdatedAt
  const asOf = updatedAt ? formatTime(new Date(updatedAt).toISOString()) : null
  // Timers stop at the last data received while offline.
  const now = online || !updatedAt ? liveNow : updatedAt
  const overdue =
    dashboard.queue.kind === 'ready' ? dashboardOverdue(dashboard.queue.data.ready, now) : null
  const failed = online && dashboard.failed
  let banner: Banner | null = null
  if (!online) banner = 'offline'
  else if (failed) banner = 'error'
  else if (overdue) banner = 'overdue'

  return (
    // Container queries: two columns need ~1060px of content (1440 design); narrower screens stack the cards.
    <div className="@container flex flex-col gap-4">
      <PageTitle
        title={greeting(user?.name)}
        subtitle="Your assigned cases, waiting patients and results ready for review."
        actions={
          <Button
            size="action"
            iconEnd={<Plus className="size-5" aria-hidden />}
            onClick={() => navigate(doctorPaths.queue)}
          >
            Open priority queue
          </Button>
        }
      />

      <CompletedAlert page="dashboard" />
      {banner === 'offline' && !dismissed.has('offline') && (
        <Alert
          type="warning"
          prominent
          title="You are offline"
          actionLabel="Retry"
          onAction={retry}
          onDismiss={dismiss('offline')}
        >
          {asOf ? `Showing your dashboard as of ${asOf}. ` : ''}Counts and waiting times are not
          updating until you reconnect.
        </Alert>
      )}
      {banner === 'error' && !dismissed.has('error') && (
        <Alert
          type="error"
          prominent
          title="Could not load your dashboard"
          actionLabel="Retry"
          onAction={retry}
          onDismiss={dismiss('error')}
        >
          Check your connection and try again.
          {asOf ? ` Counts shown are cached from ${asOf}.` : ''}
        </Alert>
      )}
      {banner === 'overdue' && overdue && !dismissed.has('overdue') && (
        <Alert
          type="error"
          prominent
          title={overdue.title}
          actionLabel="Open case"
          onAction={() => navigate(doctorPaths.case(overdue.first.visitId))}
          onDismiss={dismiss('overdue')}
        >
          {overdue.body}
        </Alert>
      )}

      <DoctorStatCards view={dashboard.stats} cached={!online || failed ? asOf : null} />

      <div className="grid grid-cols-1 items-start gap-4 @min-[1060px]:grid-cols-[minmax(0,560fr)_minmax(0,508fr)]">
        <ReadyQueueCard view={dashboard.queue} now={now} onRetry={retry} />
        <PendingReviewsCard view={dashboard.cases} now={now} onRetry={retry} />
      </div>
    </div>
  )
}
