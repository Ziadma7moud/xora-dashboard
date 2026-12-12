import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { getQueue, queryKeys, type PriorityQueue, type QueueEntry } from '@/api'
import { QUEUE_REFRESH_MS } from '@/config/queue'
import { useNow } from '@/hooks/useNow'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import type { QueueFilter } from '@/types/models'
import type { QueueVariant } from './queueVariant'

export type { QueueFilter }

export const FILTERS: { value: QueueFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'ready', label: 'Ready for the doctor' },
  { value: 'awaiting', label: 'Awaiting priority' },
  { value: 'critical', label: 'Critical' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'normal', label: 'Normal' },
]

/** Demo override (keys L / E / 0) on top of the real query state. */
export type ForcedQueueView = 'loading' | 'error' | 'empty' | null

export type QueueView =
  | { kind: 'loading' }
  /** First load failed: nothing to show. */
  | { kind: 'error' }
  | { kind: 'ready'; data: PriorityQueue }

const EMPTY: PriorityQueue = {
  ready: [],
  awaiting: [],
  counts: { all: 0, ready: 0, awaiting: 0, critical: 0, urgent: 0, normal: 0 },
  fairnessApplied: false,
}

export const countFor = (queue: PriorityQueue, filter: QueueFilter) => queue.counts[filter]

/** Ready entries shown under the filter (positions stay those of the full queue). */
export function visibleReady(queue: PriorityQueue, filter: QueueFilter) {
  const rows = queue.ready.map((visit) => ({ visit, position: visit.position }))
  if (filter === 'all' || filter === 'ready') return rows
  if (filter === 'awaiting') return []
  return rows.filter(({ visit }) => visit.priority === filter)
}

/**
 * Priority Queue data: polls for the latest order, keeps the last known list when a refresh fails
 * or the connection drops, and freezes the waiting timers while offline (Figma 2558:49706).
 * Filter and selected visit live in the URL (`?filter=&visit=`).
 */
export function usePriorityQueue(forced: ForcedQueueView, variant: QueueVariant) {
  const online = useOnlineStatus()
  const liveNow = useNow()
  const [params, setParams] = useSearchParams()

  const query = useQuery({
    queryKey: queryKeys.queue(),
    queryFn: getQueue,
    refetchInterval: online ? QUEUE_REFRESH_MS : false,
    // A failed refresh must show "Could not update the queue" (demo key F), not retry silently.
    retry: false,
    staleTime: 0,
  })

  const rawFilter = params.get('filter') as QueueFilter | null
  const filter = FILTERS.some((f) => f.value === rawFilter) ? rawFilter! : 'all'
  const selectedId = params.get('visit')

  let view: QueueView
  if (forced === 'loading') view = { kind: 'loading' }
  else if (forced === 'empty') view = { kind: 'ready', data: EMPTY }
  else if (query.data) view = { kind: 'ready', data: query.data }
  else if (query.isError || forced === 'error') view = { kind: 'error' }
  else view = { kind: 'loading' }

  // Timers stop at the time of the last data received while offline.
  const now = online || !query.dataUpdatedAt ? liveNow : query.dataUpdatedAt
  const timerOf = (visit: QueueEntry) => variant.timer(visit, now)

  const data = view.kind === 'ready' ? view.data : null
  const overdue = data?.ready.filter((v) => timerOf(v)?.state === 'overdue') ?? []
  const selected =
    (data && [...data.ready, ...data.awaiting].find((v) => v.visitId === selectedId)) || null

  const update = (next: { filter?: QueueFilter; visit?: string | null }) =>
    setParams(
      (current) => {
        const p = new URLSearchParams(current)
        if (next.filter) {
          if (next.filter === 'all') p.delete('filter')
          else p.set('filter', next.filter)
        }
        if (next.visit === null) p.delete('visit')
        else if (next.visit) p.set('visit', next.visit)
        return p
      },
      { replace: true },
    )

  return {
    variant,
    view,
    /** Data behind the filter-chip counts; kept while the list shows loading rows (Figma 2557:48854). */
    counts: forced === 'empty' ? EMPTY : (query.data ?? null),
    online,
    filter,
    setFilter: (f: QueueFilter) => update({ filter: f }),
    selected,
    select: (id: string | null) => update({ visit: id }),
    /** Show a visit even if the current filter hides it. */
    reveal: (visit: QueueEntry) =>
      update({
        visit: visit.visitId,
        filter: visibleReady(data ?? EMPTY, filter).some((r) => r.visit.visitId === visit.visitId)
          ? undefined
          : 'all',
      }),
    timerOf,
    overdue,
    /** A refresh failed while an earlier list is on screen (Figma "Queue update failed"). */
    updateFailed: forced === 'error' ? !!query.data : online && query.isError && !!query.data,
    lastUpdatedAt: query.dataUpdatedAt,
    refreshing: query.isFetching,
    refetch: () => void query.refetch(),
  }
}

export type PriorityQueueState = ReturnType<typeof usePriorityQueue>
