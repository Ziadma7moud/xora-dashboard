import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { ActivityRow, Button, EmptyState, SkeletonRow } from '@/components/ui'
import type { CardView } from '@/features/shared/dashboard/cardView'
import { formatDayTime } from '@/lib/dates'
import type { ActivityLog } from '@/types/models'
import { activityRoleLabel, adminPaths } from '../shared/adminText'
import { moduleLabel } from '../activity/activityText'
import { useStaffRoles } from '../shared/useStaffDirectory'

type Props = { view: CardView<ActivityLog[]>; onRetry: () => void }

/** "Recent activity" card: the last three audit lines (Figma 4046:25232). */
export function RecentActivityCard({ view, onRetry }: Props) {
  const roleOf = useStaffRoles()
  return (
    <section className="flex flex-col gap-2 rounded-xl border border-gray-100 bg-gray-25 p-6">
      <div className="flex items-start justify-between">
        <h2 className="text-20-semibold text-gray-800">Recent activity</h2>
        <Link
          to={adminPaths.activity}
          className="flex items-center text-16-semibold whitespace-nowrap text-primary-500 hover:underline"
        >
          View all
          <ArrowRight className="ml-1.5 size-4" aria-hidden />
        </Link>
      </div>
      {view.kind === 'loading' && (
        <div role="status">
          <span className="sr-only">Loading activity…</span>
          {Array.from({ length: 3 }, (_, i) => (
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
          title="No activity yet"
          description="Actions taken in the system will appear here."
        />
      )}
      {view.kind === 'ready' &&
        view.data.map((entry) => {
          const role = roleOf(entry.user?.id)
          return (
            <Link key={entry.id} to={adminPaths.activity}>
              <ActivityRow
                time={formatDayTime(entry.at)}
                user={entry.user?.name ?? 'System'}
                userRole={role ? activityRoleLabel(role) : ''}
                action={entry.action}
                module={moduleLabel(entry.module)}
                result={entry.result}
              />
            </Link>
          )
        })}
    </section>
  )
}
