import { Shield } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Alert, Button, EmptyState, type FeedbackType } from '@/components/ui'
import { SkeletonRow } from '@/components/ui'
import type { CardView } from '@/features/shared/dashboard/cardView'
import { DashboardCard } from '@/features/shared/dashboard/DashboardCard'
import type { AppNotification } from '@/types/models'
import { adminPaths } from '../shared/adminText'

/** Alert colour by notification type (the contract carries no severity). */
const severity = (alert: AppNotification): FeedbackType =>
  alert.type === 'account_locked' || alert.type === 'analysis_failed'
    ? 'error'
    : alert.type === 'visit_overdue'
      ? 'warning'
      : 'info'

/** Notification links use API paths ("/users/{id}"); the screens live under /admin. */
const screenOf = (link?: string) => (link?.startsWith('/users/') ? `/admin${link}` : undefined)

const RANK: Record<FeedbackType, number> = { error: 0, warning: 1, success: 2, info: 3 }

type Props = {
  view: CardView<AppNotification[]>
  onRetry: () => void
  onDismiss: (id: string) => void
}

/** "System alerts" card: unread alerts of the admin (Figma 4045:23406). */
export function SystemAlertsCard({ view, onRetry, onDismiss }: Props) {
  const navigate = useNavigate()
  return (
    <DashboardCard
      icon={Shield}
      title="System alerts"
      link={{ label: 'System activity', to: adminPaths.activity }}
      compact
      className="gap-4 self-start"
    >
      {view.kind === 'loading' && (
        <div role="status" className="flex flex-col">
          <span className="sr-only">Loading alerts…</span>
          {Array.from({ length: 4 }, (_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      )}
      {view.kind === 'error' && (
        <EmptyState
          type="error"
          className="w-full py-4"
          title="Could not load this section"
          description="We could not reach the server. Try again in a moment."
          action={<Button onClick={onRetry}>Retry</Button>}
        />
      )}
      {view.kind === 'ready' && view.data.length === 0 && (
        <EmptyState
          className="w-full py-4"
          title="No system alerts"
          description="Everything is running normally. New alerts will appear here."
        />
      )}
      {view.kind === 'ready' && view.data.length > 0 && (
        <div className="flex flex-col gap-3">
          {[...view.data]
            .sort((a, b) => RANK[severity(a)] - RANK[severity(b)])
            .map((alert) => {
              const to = screenOf(alert.link)
              return (
                <Alert
                  key={alert.id}
                  type={severity(alert)}
                  prominent
                  title={alert.title}
                  actionLabel={alert.type === 'account_locked' && to ? 'Review' : undefined}
                  onAction={to ? () => navigate(to) : undefined}
                  onDismiss={() => onDismiss(alert.id)}
                >
                  {alert.body}
                </Alert>
              )
            })}
        </div>
      )}
    </DashboardCard>
  )
}
