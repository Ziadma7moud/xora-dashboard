import { Clock } from 'lucide-react'
import { Button, EmptyState, PendingTag, QueueItem, SkeletonRow } from '@/components/ui'
import type { PriorityQueue, QueueEntry } from '@/api'
import { STATUS_LABEL } from '@/config/statuses'
import { cn } from '@/lib/cn'
import { visitBadge } from '@/lib/visit'
import { patientSummary } from './queueText'
import { visibleReady, type PriorityQueueState, type QueueView } from './usePriorityQueue'

/** Left card of the Priority Queue: "Ready for the doctor" then "Awaiting priority" (Figma 2551:50625). */
export function QueueList({ view, queue }: { view: QueueView; queue: PriorityQueueState }) {
  return (
    <section
      aria-label="Queue"
      className="flex min-w-0 flex-1 flex-col gap-3 rounded-xl border border-gray-50 bg-gray-25 px-6 py-4"
    >
      <QueueListBody view={view} queue={queue} />
    </section>
  )
}

function QueueListBody({ view, queue }: { view: QueueView; queue: PriorityQueueState }) {
  if (view.kind === 'loading') {
    return (
      <div role="status" className="flex flex-col gap-1.5 pt-1">
        <span className="sr-only">Loading priority queue…</span>
        {Array.from({ length: 6 }, (_, i) => (
          <SkeletonRow key={i} />
        ))}
      </div>
    )
  }
  if (view.kind === 'error') {
    return (
      <EmptyState
        type="error"
        className="w-full pt-10"
        title="Unable to load priority queue"
        description="We couldn't retrieve the priority queue. Please try again."
        action={<Button onClick={queue.refetch}>Retry</Button>}
      />
    )
  }

  const data: PriorityQueue = view.data
  const ready = visibleReady(data, queue.filter)
  const showAwaiting = queue.filter === 'all' || queue.filter === 'awaiting'
  const showReady = queue.filter !== 'awaiting'
  if (ready.length === 0 && (!showAwaiting || data.awaiting.length === 0)) {
    return (
      <EmptyState
        className="w-full pt-10"
        title="No patients waiting"
        description="New emergency visits appear here as soon as they are added to the queue."
      />
    )
  }

  return (
    <>
      {showReady && (
        <>
          <SectionHeader
            title="Ready for the doctor"
            count={ready.length}
            note="Imaging and analysis are complete. Priority and the waiting timer are set by the system."
          />
          <ol className="flex flex-col gap-3">
            {ready.map(({ visit, position }) => (
              <li key={visit.visitId} id={`queue-${visit.visitId}`}>
                <ReadyRow visit={visit} position={position} queue={queue} />
              </li>
            ))}
          </ol>
        </>
      )}
      {showAwaiting && data.awaiting.length > 0 && (
        <>
          <SectionHeader
            title="Awaiting priority"
            count={data.awaiting.length}
            note="Waiting for the first doctor exam, imaging or analysis. Priority and the waiting timer are set by the system once the analysis is complete."
          />
          <ul className="flex flex-col gap-3">
            {data.awaiting.map((visit) => (
              <li key={visit.visitId}>
                <AwaitingRow
                  visit={visit}
                  selected={queue.selected?.visitId === visit.visitId}
                  onSelect={() => queue.select(visit.visitId)}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

function SectionHeader({ title, count, note }: { title: string; count: number; note: string }) {
  return (
    <div className="flex flex-col gap-1 pt-0.5">
      <div className="flex items-center gap-2">
        <h2 className="text-16-semibold text-gray-800">{title}</h2>
        <span className="rounded-full bg-gray-50 px-2 py-px text-12-semibold text-gray-700">
          {count}
        </span>
      </div>
      <p className="text-12-regular text-gray-500">{note}</p>
    </div>
  )
}

function ReadyRow({
  visit,
  position,
  queue,
}: {
  visit: QueueEntry
  position: number
  queue: PriorityQueueState
}) {
  // An overdue patient is still "Waiting" in the status badge; the timer says Overdue.
  return (
    <QueueItem
      plain
      position={position}
      name={visit.patient.name}
      subtitle={patientSummary(visit)}
      priority={visit.priority!}
      timer={queue.timerOf(visit)!}
      status={visitBadge(visit.status)}
      fairness={visit.fairnessApplied}
      selected={queue.selected?.visitId === visit.visitId}
      onClick={() => queue.select(visit.visitId)}
    />
  )
}

/** "Queue Item (awaiting priority)": dashed card, clock instead of a position, three pending tags. */
function AwaitingRow({
  visit,
  selected,
  onSelect,
}: {
  visit: QueueEntry
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        'flex w-full cursor-pointer flex-wrap items-center gap-x-4 gap-y-2 rounded-[10px] border-dashed bg-gray-25 text-left',
        'focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-primary-200',
        selected
          ? 'border-2 border-primary-500 px-[15px] py-[11px]'
          : 'border border-gray-100 px-4 py-3',
      )}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gray-50 text-gray-700">
        <Clock className="size-4" aria-hidden />
      </span>
      <span className="flex min-w-24 flex-1 flex-col gap-0.5">
        <span className="truncate text-14-semibold text-gray-800">{visit.patient.name}</span>
        <span className="truncate text-12-regular text-gray-500">{patientSummary(visit)}</span>
      </span>
      <span className="ml-auto flex shrink-0 items-center gap-4">
        <PendingTag size="regular" square />
        <PendingTag size="regular" type="timer" />
        <PendingTag size="regular" type="timer" label={STATUS_LABEL[visitBadge(visit.status)]} />
      </span>
    </button>
  )
}
