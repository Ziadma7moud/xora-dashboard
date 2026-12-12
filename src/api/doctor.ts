/** Doctor reads: "my cases" feeds the dashboard and Assigned Cases from one function. */
import { PRIORITY_RANK } from '@/config/queue'
import { cairoMidnight } from '@/lib/dates'
import { eventAt, isReadyVisit, seenAtOf } from '@/lib/visit'
import type { VisitStatus } from '@/types/domain'
import type {
  Analysis,
  CaseBundle,
  DoctorDashboard,
  ImagingRequest,
  Visit,
  VisitSummary,
} from '@/types/models'
import { request, requestAll, requestPage } from './client'
import { getCase } from './clinical'
import { assignVisit, startReview } from './visits'

/** Where a case stands for the doctor (the filter chips on Assigned Cases). */
export type CaseStage = 'in-review' | 'ready' | 'ai-processing' | 'ai-failed' | 'no-xray'

export type MyCase = {
  visit: Visit
  stage: CaseStage
  /** The newest X-ray order, if any. */
  imaging: ImagingRequest | null
  analysis: Analysis | null
  /** When the doctor saw the patient, which stops the timer. */
  seenAt: string | null
}

export type DoctorStats = {
  assigned: number
  /** Cases of mine that arrived since 00:00 in Cairo. */
  newToday: number
  critical: number
  ready: number
  completedToday: number
}

/** Open statuses a visit can have while it is assigned to a doctor. */
const MINE: VisitStatus[] = [
  'waiting_xray',
  'ai_processing',
  'waiting_doctor',
  'called',
  'in_review',
]

export function caseStage(
  visit: Pick<Visit, 'status' | 'priority' | 'aiUnavailable'>,
  imaging: Pick<ImagingRequest, 'status'> | null,
): CaseStage {
  if (visit.status === 'in_review') return 'in-review'
  // Without the AI the case is ready too, but the doctor reads the images alone.
  if (imaging?.status === 'failed') return 'ai-failed'
  if (isReadyVisit(visit)) return visit.aiUnavailable ? 'ai-processing' : 'ready'
  if (visit.status === 'ai_processing') return 'ai-processing'
  return 'no-xray'
}

function toMyCase({ visit, imagingRequests, analysis }: CaseBundle): MyCase {
  const imaging = imagingRequests.at(-1) ?? null
  return { visit, imaging, analysis, stage: caseStage(visit, imaging), seenAt: seenAtOf(visit) }
}

const rank = (c: MyCase) => (c.visit.priority ? PRIORITY_RANK[c.visit.priority] : 3)

/** "Sorted by priority, then waiting time"; cases without an AI result come last. */
const byUrgency = (a: MyCase, b: MyCase) =>
  rank(a) - rank(b) || a.visit.arrivalTime.localeCompare(b.visit.arrivalTime)

/** GET /dashboard/doctor */
const getDashboard = () => request<DoctorDashboard>('GET', '/dashboard/doctor')

/**
 * The open cases of this doctor: GET /visits?assignedTo=me, plus the cases whose X-ray this doctor
 * ordered and the AI has answered or failed. The server clears `assignedDoctor` then, so
 * those come from the dashboard's pending reviews.
 */
export async function getMyCases(doctorName: string): Promise<MyCase[]> {
  const [groups, dashboard] = await Promise.all([
    Promise.all(
      MINE.map((status) => requestAll<VisitSummary>('/visits', { assignedTo: 'me', status })),
    ),
    getDashboard(),
  ])
  const ids = new Set(groups.flat().map((v) => v.id))
  const ordered = dashboard.pendingReviews.filter((r) => r.requestedBy === doctorName)
  ordered.forEach((r) => ids.add(r.visitId))
  const cases = (await Promise.all([...ids].map(getCase))).map(toMyCase)
  // Another doctor may have taken a case this doctor ordered the X-ray for.
  return cases
    .filter(({ visit }) => !visit.assignedDoctor || visit.assignedDoctor.name === doctorName)
    .sort(byUrgency)
}

export async function getDoctorStats(doctorName: string): Promise<DoctorStats> {
  const [cases, completed] = await Promise.all([
    getMyCases(doctorName),
    requestPage<VisitSummary>('/visits', {
      assignedTo: 'me',
      status: 'completed',
      date: 'today',
      limit: 1,
    }),
  ])
  const since = cairoMidnight()
  return {
    assigned: cases.length,
    newToday: cases.filter((c) => c.visit.arrivalTime >= since).length,
    critical: cases.filter((c) => c.visit.priority === 'critical').length,
    ready: cases.filter((c) => c.stage === 'ready').length,
    completedToday: completed.meta.total,
  }
}

export type PreviousVisit = Pick<VisitSummary, 'id' | 'arrivalTime' | 'reasonForVisit'> & {
  /** The doctor's final diagnosis; `null` when none was saved. */
  diagnosis: string | null
}

/** GET /patients/{id}/visits — the completed ones, with the diagnosis from each visit's case. */
export async function getPreviousVisits(patientId: string): Promise<PreviousVisit[]> {
  const visits = await request<VisitSummary[]>('GET', `/patients/${patientId}/visits`)
  return Promise.all(
    visits
      .filter((v) => v.status === 'completed')
      .map(async ({ id, arrivalTime, reasonForVisit }) => {
        const { diagnosis } = await getCase(id)
        const label = diagnosis && !diagnosis.isDraft ? diagnosis.primaryDiagnosis?.label : null
        return { id, arrivalTime, reasonForVisit, diagnosis: label ?? null }
      }),
  )
}

/** When the AI answered, for "AI completed 10:41". */
export const aiCompletedAt = (c: MyCase) =>
  c.analysis?.completedAt ?? eventAt(c.visit, 'ai_completed')

/**
 * Takes the case and starts the review, whichever of the two steps is still needed. The server
 * accepts clinical writes only from the doctor who took the case. 409 = another doctor has it.
 */
export async function takeCase(visit: Pick<Visit, 'id' | 'status'>): Promise<void> {
  if (visit.status === 'registered' || visit.status === 'waiting_doctor') {
    await assignVisit(visit.id)
    await startReview(visit.id)
  } else if (visit.status === 'called') {
    await startReview(visit.id)
  }
}
