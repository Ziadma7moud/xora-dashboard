import { PRIORITY_RANK } from '@/config/queue'
import { useDemoStore } from '@/demo/demoStore'
import { useAuthStore } from '@/store/authStore'
import { db, useDb } from '@/store/db'
import type { CaseStatus } from '@/types/domain'
import type { Patient, Visit } from '@/types/models'
import { ApiError, mock } from './client'
import { isOpen, isQueued } from './visitFilters'

/** A visit joined with its patient — what lists and the queue display. */
export type VisitWithPatient = Visit & { patient: Patient }

export function withPatient(visit: Visit): VisitWithPatient {
  const patient = db().patients.find((p) => p.id === visit.patientId)
  if (!patient) throw new ApiError(`Patient ${visit.patientId} not found.`, 500)
  return { ...visit, patient }
}

/** Visit details page: the visit, its patient and who created it. */
export type VisitDetails = VisitWithPatient & {
  creator: { name: string; title: string } | null
}

/** 409 — the patient already has an open visit (Figma 2550:49877). */
export class OpenVisitError extends ApiError {
  readonly visitId: string
  constructor(visitId: string) {
    super('This patient already has an open visit.', 409)
    this.name = 'OpenVisitError'
    this.visitId = visitId
  }
}

/** The visit was saved but not added to the queue (Figma 2549:48506). */
export class QueueNotUpdatedError extends ApiError {
  readonly visit: Visit
  constructor(visit: Visit) {
    super('The visit was saved but the queue was not updated.', 503)
    this.name = 'QueueNotUpdatedError'
    this.visit = visit
  }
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
export function getVisit(id: string): Promise<VisitDetails> {
  return mock(() => {
    const { visits, staff } = db()
    const visit = visits.find((v) => v.id === id)
    if (!visit) throw new ApiError('Visit not found.', 404)
    const creator = staff.find((s) => s.id === visit.createdBy)
    return {
      ...withPatient(visit),
      creator: creator ? { name: creator.name, title: creator.title } : null,
    }
  })
}

/**
 * GET /queue — queued visits with a priority, ordered by priority then longest wait.
 * (The fairness rule is applied when the Priority Queue page is built.)
 */
export function getQueue(): Promise<VisitWithPatient[]> {
  return mock(() =>
    db()
      .visits.filter((v) => v.priority && isOpen(v) && isQueued(v))
      .sort(
        (a, b) =>
          PRIORITY_RANK[a.priority!] - PRIORITY_RANK[b.priority!] ||
          a.arrivedAt.localeCompare(b.arrivedAt),
      )
      .map(withPatient),
  )
}

const setQueued = (id: string, queued: boolean) =>
  useDb.getState().update((d) => ({
    visits: d.visits.map((v) => (v.id === id ? { ...v, queued: queued ? undefined : false } : v)),
  }))

/**
 * POST /visits — Reception creates a visit; it joins the queue as awaiting priority
 * ("Imaging Pending"). Arrival time is set by the server.
 */
export function createVisit(input: { patientId: string; complaint: string }): Promise<Visit> {
  return mock(() => {
    const { visits, patients } = db()
    if (!patients.some((p) => p.id === input.patientId))
      throw new ApiError('Patient not found.', 404)
    const open = visits.find((v) => v.patientId === input.patientId && isOpen(v))
    if (open) throw new OpenVisitError(open.id)

    const lastNumber = Math.max(0, ...visits.map((v) => Number(v.id.split('-')[2]) || 0))
    const visit: Visit = {
      id: `ER-2026-${String(lastNumber + 1).padStart(5, '0')}`,
      patientId: input.patientId,
      complaint: input.complaint.trim(),
      priority: null,
      status: 'imaging-pending',
      arrivedAt: new Date().toISOString(),
      createdBy: useAuthStore.getState().session?.userId,
      queued: false,
    }
    useDb.getState().update((d) => ({ visits: [...d.visits, visit] }))

    // Second write: add the saved visit to the priority queue.
    if (useDemoStore.getState().consumeQueueFailure()) throw new QueueNotUpdatedError(visit)
    setQueued(visit.id, true)
    return { ...visit, queued: undefined }
  })
}

/** POST /visits/:id/queue — retry after "Visit created, but the queue was not updated". */
export function addVisitToQueue(id: string): Promise<Visit> {
  return mock(() => {
    const visit = db().visits.find((v) => v.id === id)
    if (!visit) throw new ApiError('Visit not found.', 404)
    setQueued(id, true)
    return { ...visit, queued: undefined }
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
