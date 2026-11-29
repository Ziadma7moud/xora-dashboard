import { Clock, List } from 'lucide-react'
import {
  Button,
  EmptyState,
  PendingTag,
  PriorityBadge,
  SkeletonRow,
  WaitingTimer,
} from '@/components/ui'
import type { QueueSummary, VisitWithPatient } from '@/api'
import { MAX_WAIT_SECONDS } from '@/config/queue'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { getTimer } from '@/lib/timer'
import type { CaseStatus, Priority } from '@/types/domain'
import { CardHeader, DashboardCard, SectionLabel } from '@/features/shared/dashboard/DashboardCard'
import type { CardView } from '@/features/shared/dashboard/cardView'

const statusLabel: Partial<Record<CaseStatus, string>> = {
  waiting: 'Waiting',
  overdue: 'Waiting',
  called: 'Called',
  'being-reviewed': 'In review',
}

const tone: Record<Priority, { border: string; position: string }> = {
  critical: { border: 'border-error-400', position: 'bg-error-50 text-error-600' },
  urgent: { border: 'border-warning-100', position: 'bg-warning-100 text-warning-800' },
  normal: { border: 'border-green-300', position: 'bg-green-50 text-green-700' },
}

const link = { label: 'View all', to: '/reception/queue' }

/** "Priority queue" — who is next for the doctor, and visits still awaiting a priority (Figma 2425:22633). */
export function PriorityQueueCard({
  view,
  onRetry,
}: {
  view: CardView<QueueSummary>
  onRetry: () => void
}) {
  if (view.kind === 'loading') return <LoadingQueue />

  const empty = view.kind === 'ready' && view.data.ready.length + view.data.awaiting.length === 0
  if (view.kind === 'error' || empty) {
    return (
      <DashboardCard
        icon={List}
        title="Priority queue"
        link={link}
        className={cn('gap-8', view.kind === 'error' ? 'min-h-[500px]' : 'min-h-[608px]')}
      >
        {view.kind === 'error' ? (
          <EmptyState
            type="error"
            className="w-full"
            title="Unable to load priority queue"
            description="We couldn't retrieve the priority queue. Please try again."
            action={<Button onClick={onRetry}>Retry</Button>}
          />
        ) : (
          <EmptyState
            className="w-full"
            title="No patients waiting"
            description="New emergency visits appear here as soon as they are added to the queue."
          />
        )}
      </DashboardCard>
    )
  }

  const { ready, awaiting } = view.data
  return (
    <section className="flex flex-col gap-[29px] rounded-xl border border-gray-100 bg-gray-25 p-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <CardHeader icon={List} title="Priority queue" link={link} />
          <SectionLabel label="Ready for the doctor" count={ready.length} />
        </div>
        <ol className="flex flex-col gap-3">
          {ready.map((visit, i) => (
            <ReadyRow key={visit.id} visit={visit} position={i + 1} />
          ))}
        </ol>
      </div>
      <div className="flex flex-col gap-4">
        <SectionLabel label="Awaiting priority" count={awaiting.length} />
        <ul className="flex flex-col gap-2">
          {awaiting.map((visit) => (
            <AwaitingRow key={visit.id} visit={visit} />
          ))}
        </ul>
      </div>
    </section>
  )
}

function ReadyRow({ visit, position }: { visit: VisitWithPatient; position: number }) {
  const now = useNow()
  const priority = visit.priority!
  const arrived = Date.parse(visit.arrivedAt)
  const timer = visit.reviewStartedAt
    ? getTimer(
        (Date.parse(visit.reviewStartedAt) - arrived) / 1000,
        MAX_WAIT_SECONDS[priority],
        true,
      )
    : getTimer((now - arrived) / 1000, MAX_WAIT_SECONDS[priority])
  return (
    <li
      className={cn(
        'flex items-center justify-between gap-2 rounded-xl border-l-2 px-4 shadow-cardshadow',
        tone[priority].border,
      )}
    >
      <div className="flex min-w-0 flex-col gap-px py-2">
        <p className="truncate text-14-semibold text-gray-800">{visit.patient.name}</p>
        <p className="truncate text-12-regular text-gray-500">
          {visit.id} · {statusLabel[visit.status] ?? 'Waiting'}
        </p>
      </div>
      <div className="flex w-[266px] shrink-0 items-center justify-between">
        <PriorityBadge level={priority} className="min-w-[84px]" />
        <WaitingTimer state={timer.state} label={timer.label} size="compact" />
        <span
          aria-label={`Position ${position}`}
          className={cn(
            'flex h-7 w-[34px] items-center justify-center rounded-lg text-12-bold',
            tone[priority].position,
          )}
        >
          #{position}
        </span>
      </div>
    </li>
  )
}

function AwaitingRow({ visit }: { visit: VisitWithPatient }) {
  return (
    <li className="flex items-center gap-2 rounded-xl border border-dashed border-gray-100 bg-gray-25 px-4 py-2">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gray-50 text-gray-700">
        <Clock className="size-3.5" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-px">
        <p className="truncate text-14-semibold text-gray-800">{visit.patient.name}</p>
        <p className="truncate text-10-regular text-gray-500">{visit.id}</p>
      </div>
      <PendingTag square />
      <PendingTag type="timer" />
    </li>
  )
}

/** Figma "Dashboard / Loading": section labels stay, rows become skeletons (counts are not known yet). */
function LoadingQueue() {
  const skeletons = (n: number) => (
    <div className="flex flex-col gap-1">
      {Array.from({ length: n }, (_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  )
  return (
    <section
      role="status"
      className="flex flex-col gap-[29px] rounded-xl border border-gray-100 bg-gray-25 p-6"
    >
      <span className="sr-only">Loading priority queue…</span>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <CardHeader icon={List} title="Priority queue" link={link} />
          <SectionLabel label="Ready for the doctor" />
        </div>
        {skeletons(4)}
      </div>
      <SectionLabel label="Awaiting priority" />
      {skeletons(2)}
    </section>
  )
}
