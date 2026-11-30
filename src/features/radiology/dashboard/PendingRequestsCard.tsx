import { Image } from 'lucide-react'
import { Link } from 'react-router'
import { Button, EmptyState, SkeletonRow } from '@/components/ui'
import { TwoLine } from '@/components/ui/TableRowParts'
import type { CardView } from '@/features/shared/dashboard/cardView'
import { DashboardCard } from '@/features/shared/dashboard/DashboardCard'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import type { ImagingRequest } from '@/types/models'
import { examSummary, radiologyPaths, requestPath, waitingMinutes } from '../shared/requestText'

const link = { label: 'View all', to: radiologyPaths.requests }
/** Figma 4030:9486: Patient 170, Exam fills, Waiting 86. */
const COLS = { patient: 'w-[170px] shrink-0', exam: 'min-w-0 flex-1', waiting: 'w-[86px] shrink-0' }

/** "Pending requests" — X-rays still to take, longest waiting first (Figma 4030:9486). */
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
        <span role="columnheader" className={COLS.waiting}>
          Waiting
        </span>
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
      <div role="cell" className={cn('min-w-0', COLS.patient)}>
        <TwoLine primary={request.patient.fullName} secondary={request.visitCode} />
      </div>
      <p role="cell" className={cn('truncate text-14-regular text-gray-700', COLS.exam)}>
        {examSummary(request)}
      </p>
      <p role="cell" className={cn('text-14-medium whitespace-nowrap text-gray-600', COLS.waiting)}>
        {waitingMinutes(request, now)} min
      </p>
    </Link>
  )
}
