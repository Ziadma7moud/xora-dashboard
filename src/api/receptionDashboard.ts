import { useDemoStore } from '@/demo/demoStore'
import { db } from '@/store/db'
import type { Patient } from '@/types/models'
import { mock } from './client'
import { awaitingVisits, isCompletedToday, isToday, readyVisits } from './visitFilters'
import { withPatient, type VisitWithPatient } from './visits'

/** KPI figures on the Receptionist dashboard (Figma 2295:20700). */
export type ReceptionStats = {
  registeredToday: number
  /** Visits ready for the doctor + visits awaiting priority. */
  activeVisits: number
  criticalCases: number
  completedToday: number
}

/** "Priority queue" card: ordered visits with a priority, then visits still waiting for one. */
export type QueueSummary = {
  ready: VisitWithPatient[]
  awaiting: VisitWithPatient[]
}

/** A patient record with missing details ("Pending tasks" card). */
export type PendingTask = { patient: Patient; missing: string }

/** GET /dashboard/reception/stats */
export function getReceptionStats(): Promise<ReceptionStats> {
  return mock(() => {
    const { patients, visits } = db()
    const ready = readyVisits(visits)
    return {
      registeredToday: patients.filter((p) => isToday(p.registeredAt)).length,
      activeVisits: ready.length + awaitingVisits(visits).length,
      criticalCases: ready.filter((v) => v.priority === 'critical').length,
      completedToday: visits.filter(isCompletedToday).length,
    }
  })
}

/** GET /patients/recent?limit= */
export function getRecentRegistrations(limit = 4): Promise<Patient[]> {
  return mock(() =>
    [...db().patients].sort((a, b) => b.registeredAt.localeCompare(a.registeredAt)).slice(0, limit),
  )
}

/** GET /queue/summary */
export function getQueueSummary(): Promise<QueueSummary> {
  return mock(() => {
    const { visits } = db()
    return {
      ready: readyVisits(visits, useDemoStore.getState().forceFairness).map(withPatient),
      awaiting: awaitingVisits(visits).map(withPatient),
    }
  })
}

/** GET /patients/pending-tasks?limit= — incomplete records, oldest first. */
export function getPendingTasks(limit?: number): Promise<PendingTask[]> {
  return mock(() =>
    db()
      .patients.filter((p) => p.missing.length > 0)
      .sort((a, b) => a.registeredAt.localeCompare(b.registeredAt))
      .slice(0, limit)
      .map((patient) => ({ patient, missing: patient.missing[0]! })),
  )
}
