import { isReadyVisit } from '@/lib/visit'
import type { QueueCounts, QueueItem, QueueResponse } from '@/types/models'
import { request } from './client'
import { getSeenAt } from './visits'

/** A queue item; `seenAt` stops the timer of a case under review. */
export type QueueEntry = QueueItem & { seenAt: string | null }

/** Receptionist › Priority Queue (Figma 2554:46854). */
export type PriorityQueue = {
  /** Visits with a priority, in the server's queue order. */
  ready: QueueEntry[]
  /** No priority yet (first exam, X-ray or AI pending), by arrival time. */
  awaiting: QueueEntry[]
  counts: QueueCounts
  /** The fairness rule chose the next patient ("Fairness rule applied" banner). */
  fairnessApplied: boolean
}

/** GET /queue — sorted on the server, fairness rule applied. */
export async function getQueue(): Promise<PriorityQueue> {
  const queue = await request<QueueResponse>('GET', '/queue')
  const items = await Promise.all(
    queue.items.map(async (i) => ({
      ...i,
      seenAt: await getSeenAt(i.visitId, i.status),
    })),
  )
  return {
    ready: items.filter(isReadyVisit),
    awaiting: items.filter((i) => !isReadyVisit(i)),
    counts: queue.counts,
    fairnessApplied: queue.fairnessBanner,
  }
}
