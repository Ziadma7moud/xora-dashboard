import { isOpenStatus, seenAtOf } from '@/lib/visit'
import type { Visit, VisitSummary } from '@/types/models'
import { ApiError, request } from './client'
import { getPatientVisits } from './patients'

/** GET /visits/{id} */
export const getVisit = (id: string) => request<Visit>('GET', `/visits/${id}`)

/** 409 — the patient already has an open visit (Figma 2550:49877). */
export class OpenVisitError extends ApiError {
  readonly visit: VisitSummary
  constructor(visit: VisitSummary) {
    super('This patient already has an open visit.', 409, { code: 'CONFLICT' })
    this.name = 'OpenVisitError'
    this.visit = visit
  }
}

export type NewVisit = { patientId: string; reasonForVisit: string }

/**
 * POST /visits — confirming the visit puts the patient in the doctor queue (status `registered`,
 * no priority). Arrival time is set by the server.
 */
export async function createVisit(input: NewVisit): Promise<Visit> {
  try {
    return await request<Visit>('POST', '/visits', {
      body: { ...input, reasonForVisit: input.reasonForVisit.trim() },
    })
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      const visits = await getPatientVisits(input.patientId)
      const open = visits.find((v) => isOpenStatus(v.status))
      if (open) throw new OpenVisitError(open)
    }
    throw error
  }
}

/** POST /visits/{id}/cancel */
export const cancelVisit = (id: string, reason: string) =>
  request<Visit>('POST', `/visits/${id}/cancel`, { body: { reason } })

/** POST /visits/{id}/assign — the doctor takes the case (status `called`). */
export const assignVisit = (id: string) => request<Visit>('POST', `/visits/${id}/assign`)

/** POST /visits/{id}/start-review (status `in_review`). */
export const startReview = (id: string) => request<Visit>('POST', `/visits/${id}/start-review`)

/**
 * When the doctor saw the patient, which stops the waiting timer. List responses do not carry it,
 * so it is read from the visit — only for the rows that need it.
 */
export async function getSeenAt(id: string, status: VisitSummary['status']) {
  if (status !== 'in_review' && status !== 'completed') return null
  return seenAtOf(await getVisit(id))
}
