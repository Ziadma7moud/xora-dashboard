import { Link } from 'react-router'
import { StatCard, StatCardSkeleton } from '@/components/ui'
import type { CardView } from '@/features/shared/dashboard/cardView'
import type { AdminDashboard } from '@/types/models'
import { adminPaths } from '../shared/adminText'

type Props = {
  view: CardView<AdminDashboard>
  /** Staff who were invited and have not signed in yet. */
  invited: number | undefined
}

/**
 * The four KPI cards (Figma "Stat Card v4": Total staff, Locked accounts, Pending invites, System
 * uptime). Accounts are never locked in the contract, so "Locked accounts" counts the unread
 * "Account locked" alerts. There is no uptime figure in the contract: it shows "—".
 */
export function AdminStats({ view, invited }: Props) {
  if (view.kind === 'loading') {
    return (
      <div className="grid grid-cols-2 gap-5 py-1 @min-[1060px]:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <StatCardSkeleton key={i} />
        ))}
        <span role="status" className="sr-only">
          Loading figures…
        </span>
      </div>
    )
  }
  const data = view.kind === 'ready' ? view.data : null
  const total = data ? Object.values(data.staffByRole).reduce((sum, n) => sum + n, 0) : null
  const locked = data ? data.alerts.filter((a) => a.type === 'account_locked').length : null
  const unavailable = 'Unavailable'
  return (
    <div className="grid grid-cols-2 gap-5 py-1 @min-[1060px]:grid-cols-4">
      <Link to={adminPaths.users} className="rounded-2xl">
        <StatCard
          tone="neutral"
          value={total ?? '—'}
          label="Total staff"
          chip={total === null ? unavailable : 'Across 4 roles'}
        />
      </Link>
      <Link to={adminPaths.activity} className="rounded-2xl">
        <StatCard
          tone="critical"
          value={locked ?? '—'}
          label="Locked accounts"
          chip={locked === null ? unavailable : locked > 0 ? 'Needs review' : 'All accounts OK'}
        />
      </Link>
      <Link to={`${adminPaths.users}?status=invited`} className="rounded-2xl">
        <StatCard
          tone="attention"
          value={data && invited !== undefined ? invited : '—'}
          label="Pending invites"
          chip={data && invited !== undefined ? 'Not signed in yet' : unavailable}
        />
      </Link>
      <StatCard
        tone="success"
        value="—"
        label="System uptime"
        chip={data ? 'Last 30 days' : unavailable}
      />
    </div>
  )
}
