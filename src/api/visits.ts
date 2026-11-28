import { db, useDb } from '@/store/db'
import type { CaseStatus } from '@/types/domain'
import type { Patient, Visit } from '@/types/models'
import { ApiError, mock } from './client'

/** A visit joined with its patient — what lists and the queue display. */
export type VisitWithPatient = Visit & { patient: Patient }

const PRIORITY_RANK = { critical: 0, urgent: 1, normal: 2 } as const
const ACTIVE: CaseStatus[] = [
  'waiting',
  'called',
  'being-reviewed',
  'missing-information',
  'imaging-pending',
  'ai-processing',
  'ai-completed',
  'ai-failed',
  'overdue',
]

export function withPatient(visit: Visit): VisitWithPatient {
  const patient = db().patients.find((p) => p.id === visit.patientId)
  if (!patient) throw new ApiError(`Patient ${visit.patientId} not found.`, 500)
  return { ...visit, patient }
}

/** GET /visits */
export function getVisits(): Promise<VisitWithPatient[]> {
  return mock(() =>
    db()
      .visits.map(withPatient)
      .sort((a, b) => b.arrivedAt.localeCompare(a.arrivedAt)),
  )
}

/** GET /visits/:id */
export function getVisit(id: string): Promise<VisitWithPatient> {
  return mock(() => {
    const visit = db().visits.find((v) => v.id === id)
    if (!visit) throw new ApiError('Visit not found.', 404)
    return withPatient(visit)
  })
}

/**
 * GET /queue — active visits with a priority, ordered by priority then longest wait.
 * (The fairness rule is applied when the Priority Queue page is built.)
 */
export function getQueue(): Promise<VisitWithPatient[]> {
  return mock(() =>
    db()
      .visits.filter((v) => v.priority && ACTIVE.includes(v.status))
      .sort(
        (a, b) =>
          PRIORITY_RANK[a.priority!] - PRIORITY_RANK[b.priority!] ||
          a.arrivedAt.localeCompare(b.arrivedAt),
      )
      .map(withPatient),
  )
}

/** POST /visits — Reception creates a visit; it waits for imaging. */
export function createVisit(input: {
  patientId: string
  complaint: string
  exam?: string
  views?: string
}): Promise<Visit> {
  return mock(() => {
    const { visits, patients } = db()
    if (!patients.some((p) => p.id === input.patientId))
      throw new ApiError('Patient not found.', 404)
    if (visits.some((v) => v.patientId === input.patientId && ACTIVE.includes(v.status))) {
      throw new ApiError('This patient is already in the active queue.', 409)
    }
    const lastNumber = Math.max(...visits.map((v) => Number(v.id.split('-')[2])))
    const visit: Visit = {
      ...input,
      id: `ER-2026-${String(lastNumber + 1).padStart(5, '0')}`,
      priority: null,
      status: 'imaging-pending',
      arrivedAt: new Date().toISOString(),
    }
    useDb.getState().update((d) => ({ visits: [...d.visits, visit] }))
    return visit
  })
}

/** PATCH /visits/:id/status */
export function updateVisitStatus(id: string, status: CaseStatus): Promise<Visit> {
  return mock(() => {
    let updated: Visit | undefined
    useDb.getState().update((d) => ({
      visits: d.visits.map((v) => (v.id === id ? (updated = { ...v, status }) : v)),
    }))
    if (!updated) throw new ApiError('Visit not found.', 404)
    return updated
  })
}
