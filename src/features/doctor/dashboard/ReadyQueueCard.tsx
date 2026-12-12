import { List } from 'lucide-react'
import { Link } from 'react-router'
import type { PriorityQueue, QueueEntry } from '@/api'
import { Button, EmptyState, PriorityBadge, SkeletonList, WaitingTimer } from '@/components/ui'
import type { CardView } from '@/features/shared/dashboard/cardView'
import { DashboardCard } from '@/features/shared/dashboard/DashboardCard'
import { cn } from '@/lib/cn'
import type { Priority, VisitStatus } from '@/types/domain'
import { doctorPaths } from '../shared/caseText'
import { doctorListTimer } from '../shared/caseTimer'

const ROWS = 5
const link = { label: 'View all', to: doctorPaths.queue }

const STATUS: Partial<Record<VisitStatus, string>> = { called: 'Called', in_review: 'In review' }

const tone: Record<Priority, { border: string; rank: string }> = {
  critical: { border: 'border-error-400', rank: 'bg-error-50 text-error-500' },
  urgent: { border: 'border-warning-300', rank: 'bg-warning-100 text-warning-600' },
  normal: { border: 'border-green-400', rank: 'bg-green-50 text-green-600' },
}

type Props = { view: CardView<PriorityQueue>; now: number; onRetry: () => void }

/** "Priority queue" — the next patients who are ready for the doctor (Figma 4039:15691). */
export function ReadyQueueCard(props: Props) {
  return (
    <DashboardCard icon={List} title="Priority queue" link={link} compact className="gap-4">
      <Body {...props} />
    </DashboardCard>
  )
}

function Body({ view, now, onRetry }: Props) {
  if (view.kind === 'loading')
    return <SkeletonList className="flex flex-col gap-3" rows={5} label="Loading the queue…" />
  if (view.kind === 'error') {
    return (
      <EmptyState
        type="error"
        className="w-full"
        title="Could not load the queue"
        description="We could not reach the server. Check your connection and try again."
        action={<Button onClick={onRetry}>Retry</Button>}
      />
    )
  }
  const { ready } = view.data
  if (ready.length === 0) {
    return (
      <EmptyState
        className="w-full"
        title="No patients waiting"
        description="Patients assigned to you will appear here with their priority and waiting time."
      />
    )
  }
  return (
    <>
      <div className="flex items-center gap-2">
        <p className="text-14-medium text-gray-600">Ready for review</p>
        <span className="rounded-full bg-primary-50 px-2 text-12-semibold text-primary-600">
          {ready.length}
        </span>
      </div>
      <ol className="-mt-1 flex flex-col gap-3">
        {ready.slice(0, ROWS).map((visit) => (
          <QueueRow key={visit.visitId} visit={visit} now={now} />
        ))}
      </ol>
    </>
  )
}

function QueueRow({ visit, now }: { visit: QueueEntry; now: number }) {
  const { border, rank } = tone[visit.priority!]
  const timer = doctorListTimer(visit, now)
  return (
    <li>
      <Link
        to={doctorPaths.priority(visit.visitId)}
        className={cn(
          'flex items-center gap-3 border-l-2 px-3 py-2 hover:bg-primary-25 focus-visible:outline-3 focus-visible:outline-primary-200',
          border,
        )}
      >
        <span className="flex w-[170px] min-w-0 flex-col gap-0.5">
          <span className="truncate text-14-semibold text-gray-800">{visit.patient.name}</span>
          <span className="truncate text-12-regular text-gray-500">
            {/* The visit code does not fit next to it. */}
            {visit.aiUnavailable ? 'AI unavailable' : visit.visitCode} ·{' '}
            {STATUS[visit.status] ?? 'Waiting'}
          </span>
        </span>
        <PriorityBadge level={visit.priority!} />
        {timer && <WaitingTimer state={timer.state} label={timer.label} size="compact" />}
        <span
          className={cn(
            'flex h-6 w-8 shrink-0 items-center justify-center rounded-md text-12-bold',
            rank,
          )}
        >
          #{visit.position}
        </span>
      </Link>
    </li>
  )
}
