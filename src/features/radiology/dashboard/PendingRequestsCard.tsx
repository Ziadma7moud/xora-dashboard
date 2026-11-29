import { Image } from 'lucide-react'
import { Link } from 'react-router'
import { Button, EmptyState, PendingTag, PriorityBadge, SkeletonRow } from '@/components/ui'
import { TwoLine } from '@/components/ui/TableRowParts'
import type { ImagingRequest } from '@/api'
import type { CardView } from '@/features/shared/dashboard/cardView'
import { DashboardCard } from '@/features/shared/dashboard/DashboardCard'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import {
  examSummary,
  isOverdue,
  radiologyPaths,
  requestPath,
  waitingMinutes,
} from '../shared/requestText'

const link = { label: 'View all', to: radiologyPaths.requests }
const COLS = { patient: 'w-[170px]', exam: 'w-[150px]', priority: 'w-[100px]' }

/** "Pending requests" — X-rays still to take, in queue order (Figma 4030:9486). */
export function PendingRequestsCard({
  view,
  onRetry,
  className,
}: {
  view: CardView<ImagingRequest[]>
  onRetry: () => void
  className?: string
}) {
  return (
    <DashboardCard
      icon={Image}
      title="Pending requests"
      link={link}
      compact
      className={cn('gap-4', className)}
    >
      <Body view={view} onRetry={onRetry} />
    </DashboardCard>
  )
}

function Body({ view, onRetry }: { view: CardView<ImagingRequest[]>; onRetry: () => void }) {
  if (view.kind === 'loading') {
    return (
      <div role="status" className="flex flex-col">
        <span className="sr-only">Loading requests…</span>
        {Array.from({ length: 5 }, (_, i) => (
          <SkeletonRow key={i} />
        ))}
      </div>
    )
  }
  if (view.kind === 'error') {
    return (
      <EmptyState
        type="error"
        className="w-full py-4"
        title="Could not load requests"
        description="We could not reach the server. Check your connection and try again."
        action={<Button onClick={onRetry}>Retry</Button>}
      />
    )
  }
  if (view.data.length === 0) {
    return (
      <EmptyState
        className="w-full py-4"
        title="No pending imaging requests"
        description="New X-ray requests from doctors will appear here automatically."
      />
    )
  }
  return (
    <div role="table" aria-label="Pending requests" className="flex flex-col">
      <div
        role="row"
        className="flex gap-3 rounded-lg bg-primary-25 py-2 pr-4 pl-3 text-14-semibold text-primary-600"
      >
        <span role="columnheader" className={COLS.patient}>
          Patient
        </span>
        <span role="columnheader" className={COLS.exam}>
          Exam
        </span>
        <span role="columnheader" className={COLS.priority}>
          Priority
        </span>
        <span role="columnheader">Waiting</span>
      </div>
      {view.data.map((request) => (
        <PendingRow key={request.id} request={request} />
      ))}
    </div>
  )
}

function PendingRow({ request }: { request: ImagingRequest }) {
  const now = useNow(30_000)
  return (
    <Link
      role="row"
      to={requestPath(request)}
      className="flex items-center gap-3 border-b border-gray-50 py-3 pr-4 pl-3 hover:bg-primary-25"
    >
      <div role="cell" className={cn('min-w-0 shrink-0', COLS.patient)}>
        <TwoLine primary={request.patient.name} secondary={request.id} />
      </div>
      <p role="cell" className={cn('shrink-0 truncate text-14-regular text-gray-700', COLS.exam)}>
        {examSummary(request)}
      </p>
      {/* min-w-fit: "Priority pending" is wider than the 100px column; it pushes the last column. */}
      <div role="cell" className={cn('min-w-fit shrink-0', COLS.priority)}>
        {request.priority ? (
          <PriorityBadge level={request.priority} />
        ) : (
          <PendingTag className="h-7" />
        )}
      </div>
      <p
        role="cell"
        className={cn(
          'text-14-medium whitespace-nowrap',
          isOverdue(request, now) ? 'text-error-500' : 'text-gray-600',
        )}
      >
        {waitingMinutes(request, now)} min
      </p>
    </Link>
  )
}
