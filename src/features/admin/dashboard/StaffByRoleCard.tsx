import { Users } from 'lucide-react'
import { Link } from 'react-router'
import { Button, EmptyState, SkeletonRow } from '@/components/ui'
import type { CardView } from '@/features/shared/dashboard/cardView'
import { DashboardCard } from '@/features/shared/dashboard/DashboardCard'
import { cn } from '@/lib/cn'
import type { Role } from '@/types/domain'
import { adminPaths, ROLE_ORDER, rolePlural } from '../shared/adminText'

/** Bar colours from Figma (4045:23449 …): primary 500, 300, 200, 100. */
const BAR: Record<Role, string> = {
  doctor: 'bg-primary-500',
  receptionist: 'bg-primary-300',
  radiographer: 'bg-primary-200',
  admin: 'bg-primary-100',
}

/** The longest bar fills two thirds of the track, as in Figma (300 of 458 px for 24 staff). */
const LONGEST_BAR = 66

type Props = {
  view: CardView<Record<Role, number>>
  invited: number | undefined
  onRetry: () => void
}

/** "Staff by role" card (Figma 4045:23446). */
export function StaffByRoleCard({ view, invited, onRetry }: Props) {
  const counts = view.kind === 'ready' ? view.data : null
  const longest = counts ? Math.max(1, ...ROLE_ORDER.map((role) => counts[role])) : 1
  return (
    <DashboardCard
      icon={Users}
      title="Staff by role"
      link={{ label: 'User management', to: adminPaths.users }}
      compact
      className="gap-4"
    >
      {view.kind === 'loading' && (
        <div role="status" className="flex flex-col">
          <span className="sr-only">Loading staff…</span>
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
      {counts && (
        <div className="flex flex-col gap-4">
          {ROLE_ORDER.map((role) => (
            <Link
              key={role}
              to={`${adminPaths.users}?role=${role}`}
              className="flex flex-col gap-1.5 rounded"
            >
              <div className="flex items-start justify-between text-14-medium text-gray-700">
                <span>{rolePlural[role]}</span>
                <span className="text-14-semibold text-gray-800">{counts[role]}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-sm bg-gray-50">
                <div
                  className={cn('h-2 rounded-sm', BAR[role])}
                  style={{ width: `${(counts[role] / longest) * LONGEST_BAR}%` }}
                />
              </div>
            </Link>
          ))}
          {!!invited && (
            <p className="rounded-lg bg-primary-25 p-3 text-12-regular text-primary-600">
              {invited} invited staff have not signed in yet. Resend invites from User management.
            </p>
          )}
        </div>
      )}
    </DashboardCard>
  )
}
