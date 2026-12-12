/** Queue order and fairness rule of `GET /queue`. */
import { FAIRNESS_QUOTA, PRIORITY_RANK, READY_STATUSES } from '@/config/queue'
import { useDemoStore } from '@/demo/demoStore'
import { db } from '@/store/db'
import type { QueueCounts, QueueResponse } from '@/types/models'
import type { VisitRow } from '../rows'
import { findPatient, isOpenVisit, toPatientSummary, userName } from './views'

const isReady = (v: VisitRow) => !!v.priority && READY_STATUSES.includes(v.status)

/** When a doctor took the visit *after* the AI gave it a priority. */
const takenAt = (v: VisitRow) =>
  v.timeline.findLast((e) => e.event === 'assigned' && e.at >= (v.prioritySetAt ?? e.at))?.at

/** Critical cases taken in a row, most recent first. */
function criticalStreak(visits: VisitRow[]): number {
  const taken = visits
    .filter((v) => v.priority && takenAt(v))
    .sort((a, b) => takenAt(b)!.localeCompare(takenAt(a)!))
  const firstOther = taken.findIndex((v) => v.priority !== 'critical')
  return firstOther === -1 ? taken.length : firstOther
}

/**
 * Critical, urgent, normal; inside one priority the earliest `dueAt` first. After
 * `FAIRNESS_QUOTA` critical cases in a row, the longest-waiting patient takes the next slot.
 */
function order(visits: VisitRow[]) {
  const open = visits.filter(isOpenVisit)
  const ready = open
    .filter(isReady)
    .sort(
      (a, b) =>
        PRIORITY_RANK[a.priority!] - PRIORITY_RANK[b.priority!] || a.dueAt!.localeCompare(b.dueAt!),
    )
  const awaiting = open
    .filter((v) => !isReady(v))
    .sort((a, b) => a.arrivalTime.localeCompare(b.arrivalTime))

  // Demo key R skips the streak check.
  const due = useDemoStore.getState().forceFairness || criticalStreak(visits) >= FAIRNESS_QUOTA
  const longest = ready
    .filter((v) => v.status === 'waiting_doctor')
    .sort((a, b) => a.arrivalTime.localeCompare(b.arrivalTime))[0]
  // A critical longest-waiting patient is already in front: the rule changes nothing.
  const fairness = due && longest && longest.priority !== 'critical' ? longest : undefined
  return {
    ready: fairness ? [fairness, ...ready.filter((v) => v !== fairness)] : ready,
    awaiting,
    fairness,
  }
}

export function queueCounts(): QueueCounts {
  const { ready, awaiting } = order(db().visits)
  const of = (p: string) => ready.filter((v) => v.priority === p).length
  return {
    all: ready.length + awaiting.length,
    ready: ready.length,
    awaiting: awaiting.length,
    critical: of('critical'),
    urgent: of('urgent'),
    normal: of('normal'),
  }
}

export function queueResponse(filter = 'all'): QueueResponse {
  const { ready, awaiting, fairness } = order(db().visits)
  const items = [...ready, ...awaiting].map((v, i) => {
    const p = toPatientSummary(findPatient(v.patientId))
    return {
      visitId: v.id,
      visitCode: v.visitCode,
      patient: { name: p.fullName, age: p.age, gender: p.gender },
      priority: v.priority,
      status: v.status,
      arrivalTime: v.arrivalTime,
      dueAt: v.dueAt,
      fairnessApplied: v === fairness,
      aiUnavailable: v.aiUnavailable,
      assignedDoctor: v.assignedDoctorId ? userName(v.assignedDoctorId) : null,
      position: i + 1,
    }
  })
  const keep: Record<string, (i: (typeof items)[number]) => boolean> = {
    all: () => true,
    ready: (i) => i.position <= ready.length,
    awaiting: (i) => i.position > ready.length,
  }
  return {
    serverTime: new Date().toISOString(),
    fairnessBanner: !!fairness,
    counts: queueCounts(),
    items: items.filter(keep[filter] ?? ((i) => i.priority === filter)),
  }
}
