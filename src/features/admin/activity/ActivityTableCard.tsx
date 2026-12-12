import {
  ActivityHeader,
  ActivityRow,
  Button,
  EmptyState,
  Pagination,
  SkeletonRow,
} from '@/components/ui'
import { formatDayTime } from '@/lib/dates'
import { activityRoleLabel } from '../shared/adminText'
import { useStaffRoles } from '../shared/useStaffDirectory'
import { moduleLabel } from './activityText'
import { PAGE_SIZE, type ActivityView } from './useActivityLog'

type Props = {
  view: ActivityView
  caption: string
  page: number
  onPageChange: (page: number) => void
  onRetry: () => void
}

/** The log table of System Activity (Figma 4052:27872). */
export function ActivityTableCard({ view, caption, page, onPageChange, onRetry }: Props) {
  const roleOf = useStaffRoles()
  const total = view.kind === 'ready' ? view.all.length : null
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-gray-25 p-6">
      <div className="flex items-start justify-between text-14-regular text-gray-500">
        <p>{view.kind === 'loading' ? 'Loading activity...' : caption}</p>
        {total !== null && (
          <p className="text-14-medium text-gray-600">
            {total} event{total === 1 ? '' : 's'}
          </p>
        )}
      </div>
      <ActivityHeader />
      {view.kind === 'loading' ? (
        <div role="status" className="flex flex-col">
          <span className="sr-only">Loading activity…</span>
          {Array.from({ length: PAGE_SIZE }, (_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      ) : view.kind === 'error' ? (
        <EmptyState
          type="error"
          className="mx-auto py-18"
          title="Could not load system activity"
          description="We could not reach the server. Try again in a moment."
          action={<Button onClick={onRetry}>Retry</Button>}
        />
      ) : view.all.length === 0 ? (
        <EmptyState
          type="no-results"
          className="mx-auto py-18"
          title="No activity for this date"
          description="Try another date or clear the filters."
        />
      ) : (
        <div role="table" aria-label="System activity" className="flex flex-col">
          {view.rows.map((log) => {
            const role = roleOf(log.user?.id)
            return (
              <ActivityRow
                key={log.id}
                time={formatDayTime(log.at)}
                user={log.user?.name ?? 'System'}
                userRole={log.user ? (role ? activityRoleLabel(role) : '—') : 'Automated'}
                action={log.action}
                module={moduleLabel(log.module)}
                result={log.result}
              />
            )
          })}
        </div>
      )}
      {total !== null && total > PAGE_SIZE && (
        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          onPageChange={onPageChange}
          itemLabel="events"
        />
      )}
    </section>
  )
}
