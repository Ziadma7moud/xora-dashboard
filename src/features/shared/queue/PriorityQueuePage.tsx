import { useState, type ReactNode } from 'react'
import { Alert, Button, FilterChip, PageTitle } from '@/components/ui'
import { FAIRNESS_QUOTA } from '@/config/queue'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { formatTime } from '@/lib/dates'
import { QueueDetailsPanel } from './QueueDetailsPanel'
import { QueueList } from './QueueList'
import type { QueueVariant } from './queueVariant'
import {
  countFor,
  FILTERS,
  usePriorityQueue,
  type ForcedQueueView,
  type PriorityQueueState,
} from './usePriorityQueue'

type Banner = 'offline' | 'failed' | 'fairness' | 'overdue'

/**
 * Priority Queue of the Receptionist and the Doctor. `variant` holds the copy, timers and buttons of
 * the role. Figma (Receptionist; Doctor 4039:16750): Waiting patients 2554:46854 ·
 * Ready patient selected 2554:47241 · Awaiting-priority patient selected 2554:47675 ·
 * Filtered: Critical 2554:48403 · Filtered: Awaiting priority 2557:48647 · Loading 2557:48854 ·
 * No waiting patients 2557:49094 · Fairness rule applied 2558:49226 · Queue update failed
 * 2558:49466 · Offline 2558:49706.
 * Demo keys: L loading · E update failed · F fail the next refresh · 0 empty · O offline ·
 * A show the overdue alert again · R fairness rule.
 */
export function PriorityQueuePage({
  variant,
  notice,
}: {
  variant: QueueVariant
  /** Message of the role above the banners ("Case completed"). */
  notice?: ReactNode
}) {
  const [forced, setForced] = useState<ForcedQueueView>(null)
  const [dismissed, setDismissed] = useState<Set<Banner>>(new Set())
  const queue = usePriorityQueue(forced, variant)
  const { view } = queue

  const toggle = (v: Exclude<ForcedQueueView, null>) => setForced((f) => (f === v ? null : v))
  const undismiss = (banner: Banner) =>
    setDismissed((d) => new Set([...d].filter((b) => b !== banner)))
  useDemoKeys({
    L: () => toggle('loading'),
    E: () => toggle('error'),
    '0': () => toggle('empty'),
    O: () => {
      undismiss('offline')
      useDemoStore.getState().toggleOffline()
    },
    F: () => {
      undismiss('failed')
      useDemoStore.getState().armFailure()
      queue.refetch()
    },
    A: () => undismiss('overdue'),
    R: () => {
      undismiss('fairness')
      useDemoStore.getState().toggleFairness()
      queue.refetch()
    },
  })

  const data = view.kind === 'ready' ? view.data : null
  // One banner at a time, most important first (each Figma state shows a single banner).
  const banners: Record<Banner, boolean> = {
    offline: !queue.online,
    failed: queue.updateFailed,
    fairness: !!data?.fairnessApplied,
    overdue: queue.overdue.length > 0,
  }
  const banner = (Object.keys(banners) as Banner[]).find((b) => banners[b] && !dismissed.has(b))
  const dismiss = (b: Banner) => () => setDismissed((d) => new Set(d).add(b))
  const refresh = () => {
    setForced(null)
    undismiss('failed')
    queue.refetch()
  }

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        titleTone="gray"
        title="Priority Queue"
        subtitle={variant.subtitle}
        actions={
          <Button
            variant="neutral"
            size="lg"
            className="w-[120px] text-14-semibold!"
            loading={queue.refreshing && view.kind === 'ready' && !forced}
            onClick={refresh}
          >
            Refresh
          </Button>
        }
        className="mb-2"
      />

      {notice}
      {banner && (
        <QueueBanner banner={banner} queue={queue} onRetry={refresh} onDismiss={dismiss(banner)} />
      )}

      <div role="group" aria-label="Filter queue" className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <FilterChip
            key={f.value}
            selected={queue.filter === f.value}
            onClick={() => queue.setFilter(f.value)}
          >
            {f.label}
            {queue.counts && ` (${countFor(queue.counts, f.value)})`}
          </FilterChip>
        ))}
      </div>

      <div className="flex min-h-[586px] gap-4">
        <QueueList view={view} queue={queue} />
        <QueueDetailsPanel queue={queue} />
      </div>
    </div>
  )
}

function QueueBanner({
  banner,
  queue,
  onRetry,
  onDismiss,
}: {
  banner: Banner
  queue: PriorityQueueState
  onRetry: () => void
  onDismiss: () => void
}) {
  if (banner === 'offline') {
    const asOf = queue.lastUpdatedAt
      ? `Showing the queue as of ${formatTime(new Date(queue.lastUpdatedAt).toISOString())}. `
      : ''
    return (
      <Alert banner type="warning" title="You are offline" onDismiss={onDismiss}>
        {asOf}Waiting times are not updating until you reconnect.
      </Alert>
    )
  }
  if (banner === 'failed') {
    return (
      <Alert
        banner
        type="error"
        title="Could not update the queue"
        actionLabel="Retry"
        onAction={onRetry}
        onDismiss={onDismiss}
      >
        The list below may be out of date. Retry to get the latest order and waiting times.
      </Alert>
    )
  }
  if (banner === 'fairness') {
    return (
      <Alert banner type="info" title="Fairness rule applied" onDismiss={onDismiss}>
        After {FAIRNESS_QUOTA} consecutive critical cases, the patient who has waited longest is
        called next.
      </Alert>
    )
  }
  const text = queue.variant.overdueText(queue.overdue)
  return (
    <Alert
      banner
      type="error"
      title={text.title}
      actionLabel="View overdue"
      onAction={() => {
        const first = queue.overdue[0]!
        queue.reveal(first)
        document.getElementById(`queue-${first.visitId}`)?.scrollIntoView({ block: 'nearest' })
      }}
      onDismiss={onDismiss}
    >
      {text.body}
    </Alert>
  )
}
