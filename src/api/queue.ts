import { useDemoStore } from '@/demo/demoStore'
import { db } from '@/store/db'
import { mock } from './client'
import { awaitingVisits, orderQueue } from './visitFilters'
import { withPatient, type VisitWithPatient } from './visits'

/** A visit in the "Ready for the doctor" list; `fairness` = moved to the front by the fairness rule. */
export type QueueEntry = VisitWithPatient & { fairness?: boolean }

/** Receptionist › Priority Queue (Figma 2554:46854). */
export type PriorityQueue = {
  /** Visits with a priority, in queue order (position = index + 1). */
  ready: QueueEntry[]
  /** Queued visits still waiting for imaging and analysis, newest first. */
  awaiting: VisitWithPatient[]
  /** The fairness rule changed the order ("Fairness rule applied" banner). */
  fairnessApplied: boolean
}

/** GET /queue — the full priority queue with the fairness rule applied. */
export function getQueue(): Promise<PriorityQueue> {
  return mock(() => {
    const { visits } = db()
    const { ready, fairnessId } = orderQueue(visits, useDemoStore.getState().forceFairness)
    return {
      ready: ready.map((v) => ({ ...withPatient(v), fairness: v.id === fairnessId || undefined })),
      awaiting: awaitingVisits(visits).map(withPatient),
      fairnessApplied: fairnessId !== null,
    }
  })
}
