import type { Side, View, VisitStatus } from '@/types/domain'
import { AI_UNAVAILABLE_PRIORITY } from '@/config/queue'
import { seedId } from '../ids'
import { dueAtFor, priorityFor } from '../priority'
import type { Box } from '@/types/models'
import type { AnalysisRow, ImagingRow, VisitRow, XrayImageRow } from '../rows'
import { SYSTEM, timelineEvent } from '../timeline'
import { STAFF_IDS } from './staff'

const MONA = 'Mona Fathy'
const OMAR = 'Omar Nabil'
const KARIM = 'Dr. Karim Adel'

export type Exam = {
  exam: string
  bodyPart: string
  side: Side
  views: View[]
  clinicalNote?: string
  positioningNote?: string
}

/** One seeded ER case; every time is an ISO string and later steps are optional. */
export type CaseSpec = {
  /** Visit number: 418 → ER-2026-00418. */
  n: number
  patient: number
  reason: string
  status: VisitStatus
  arrived: string
  xray?: Exam & {
    requested: string
    verified?: string
    uploaded?: string
    failed?: boolean
    /** AI boxes, as fractions of the image. */
    boxes?: Box[]
  }
  /** AI result. Without `xray` it only stands for an earlier, archived analysis. */
  ai?: { at: string; suspicion: number }
  assigned?: string
  review?: string
  completed?: string
}

export type SeededCase = {
  visit: VisitRow
  imaging?: ImagingRow
  analysis?: AnalysisRow
  images: XrayImageRow[]
}

/** A seeded failure comes two minutes after the upload, as in Figma (10:38 → 10:40). */
const failedAt = (uploaded: string) => new Date(Date.parse(uploaded) + 120_000).toISOString()

function visitOf(s: CaseSpec): VisitRow {
  // After an AI failure the patient waits for the doctor with the default priority.
  const failed = s.xray?.failed ? failedAt(s.xray.uploaded!) : null
  const priority = s.ai ? priorityFor(s.ai.suspicion) : failed ? AI_UNAVAILABLE_PRIORITY : null
  const prioritySetAt = s.ai?.at ?? failed
  const events = [
    timelineEvent('visit_created', s.arrived, MONA),
    s.xray && timelineEvent('xray_requested', s.xray.requested, KARIM),
    s.xray?.uploaded && timelineEvent('xray_uploaded', s.xray.uploaded, OMAR),
    failed && timelineEvent('ai_failed', failed, SYSTEM),
    s.ai && timelineEvent('ai_completed', s.ai.at, SYSTEM),
    s.assigned && timelineEvent('assigned', s.assigned, KARIM),
    s.review && timelineEvent('review_started', s.review, KARIM),
    s.completed && timelineEvent('completed', s.completed, KARIM),
  ]
  return {
    id: seedId('visit', s.n),
    visitCode: `ER-2026-${String(s.n).padStart(5, '0')}`,
    patientId: seedId('patient', s.patient),
    reasonForVisit: s.reason,
    arrivalTime: s.arrived,
    status: s.status,
    priority,
    prioritySetAt,
    dueAt: priority && prioritySetAt ? dueAtFor(priority, prioritySetAt) : null,
    aiUnavailable: !!failed,
    fairnessApplied: false,
    disposition: s.completed ? 'discharge_follow_up' : null,
    completedAt: s.completed ?? null,
    cancelReason: null,
    createdBy: MONA,
    // Ordering an X-ray assigns the case; the AI's answer or failure sends it back to the queue.
    assignedDoctorId: s.assigned || (s.xray && !prioritySetAt) ? STAFF_IDS.karim : null,
    timeline: events.filter((e) => !!e),
  }
}

export function buildCase(s: CaseSpec): SeededCase {
  const visit = visitOf(s)
  if (!s.xray) return { visit, images: [] }
  const { requested, verified, uploaded, failed, boxes, ...exam } = s.xray
  const imaging: ImagingRow = {
    ...exam,
    id: seedId('imaging', s.n),
    visitId: visit.id,
    requestedById: STAFF_IDS.karim,
    requestedAt: requested,
    verifiedAt: verified ?? null,
    status: failed
      ? 'failed'
      : s.ai
        ? 'analyzed'
        : uploaded
          ? 'uploaded'
          : verified
            ? 'verified'
            : 'pending',
  }
  if (!uploaded) return { visit, imaging, images: [] }

  const images = exam.views.map((view, i): XrayImageRow => {
    const fileName = `${exam.exam.split(' ')[0]!.toLowerCase()}_${view.toLowerCase()}.jpg`
    return {
      id: seedId('image', s.n * 10 + i),
      imagingRequestId: imaging.id,
      view,
      fileName,
      fileUrl: `/uploads/xrays/${visit.visitCode}/${fileName}`,
      sizeBytes: 2_516_582,
      uploadedBy: OMAR,
      uploadedAt: uploaded,
      reviewedByDoctor: false,
    }
  })
  const analysis: AnalysisRow = {
    id: seedId('analysis', s.n),
    imagingRequestId: imaging.id,
    status: failed ? 'failed' : s.ai ? 'completed' : 'processing',
    suspicion: s.ai?.suspicion ?? null,
    region: s.ai ? exam.bodyPart.toLowerCase() : null,
    boxes: boxes ?? [],
    modelName: 'xora-fracture',
    modelVersion: '1.0',
    attempts: 1,
    startedAt: uploaded,
    completedAt: s.ai?.at ?? null,
    error: failed ? 'The analysis could not be completed.' : null,
    answersAt: null,
    alwaysFails: failed,
  }
  return { visit, imaging, analysis, images }
}
