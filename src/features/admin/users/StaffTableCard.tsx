import { Button, EmptyState, Pagination, SkeletonRow, StaffHeader, StaffRow } from '@/components/ui'
import { departmentName, lastActiveText, roleLabel } from '../shared/adminText'
import { PAGE_SIZE, type StaffView } from './useStaffList'

type Props = {
  view: StaffView
  /** What the left caption says: "Sorted by name (A–Z)", "Filters: Doctor · Active", … */
  caption: string
  sort: 'name' | '-name'
  onToggleSort: () => void
  page: number
  onPageChange: (page: number) => void
  /** The search text or filter that emptied the list, for the "No staff match" state. */
  emptyTitle: string | null
  onClear: () => void
  onRetry: () => void
  onView: (id: string) => void
}

/** The staff table card of User Management (Figma "Staff table", 4046:24074). */
export function StaffTableCard(props: Props) {
  const { view } = props
  const total = view.kind === 'ready' ? view.total : null
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-gray-25 p-6">
      <div className="flex items-start justify-between text-14-regular text-gray-500">
        <p>{view.kind === 'loading' ? 'Loading staff...' : props.caption}</p>
        {total !== null && <p className="text-14-medium text-gray-600">{total} staff</p>}
      </div>
      <StaffHeader sort={props.sort} onSortName={props.onToggleSort} />
      <Body {...props} />
      {view.kind === 'ready' && view.total > PAGE_SIZE && (
        <Pagination
          page={props.page}
          pageSize={PAGE_SIZE}
          total={view.total}
          onPageChange={props.onPageChange}
          itemLabel="staff"
        />
      )}
    </section>
  )
}

function Body({ view, emptyTitle, onClear, onRetry, onView }: Props) {
  if (view.kind === 'loading') {
    return (
      <div role="status" className="flex flex-col">
        <span className="sr-only">Loading staff…</span>
        {Array.from({ length: PAGE_SIZE }, (_, i) => (
          <SkeletonRow key={i} />
        ))}
      </div>
    )
  }
  if (view.kind === 'error') {
    return (
      <EmptyState
        type="error"
        className="mx-auto py-18"
        title="Could not load staff accounts"
        description="We could not reach the server. Try again in a moment."
        action={<Button onClick={onRetry}>Retry</Button>}
      />
    )
  }
  if (view.total === 0) {
    return emptyTitle ? (
      <EmptyState
        type="no-results"
        className="mx-auto py-18"
        title={emptyTitle}
        description="Check the spelling or clear the filters."
        action={
          <Button variant="neutral" onClick={onClear}>
            Clear filters
          </Button>
        }
      />
    ) : (
      <EmptyState
        className="mx-auto py-18"
        title="No staff yet"
        description="Add the first staff member to create an account."
      />
    )
  }
  return (
    <div role="table" aria-label="Staff" className="flex flex-col">
      {view.rows.map((u) => (
        <StaffRow
          key={u.id}
          name={u.name}
          email={u.email}
          role={roleLabel(u.role)}
          department={departmentName(u)}
          status={u.lock ? 'locked' : u.status}
          lastActive={lastActiveText(u.lastActiveAt)}
          onView={() => onView(u.id)}
        />
      ))}
    </div>
  )
}
