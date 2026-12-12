/** Writes shared by several endpoints: visit changes, notifications and the pretend AI. */
import { PRIORITY_THRESHOLDS } from '@/config/queue'
import { db, useDb } from '@/store/db'
import type { NotificationType, Role } from '@/types/domain'
import type { Box, TimelineEventKey } from '@/types/models'
import { newId } from '../ids'
import { dueAtFor, priorityFor } from '../priority'
import type { AnalysisRow, ImagingRow, VisitRow } from '../rows'
import { SYSTEM, timelineEvent } from '../timeline'
import { findImaging, findPatient, findVisit } from './views'

export function saveVisit(
  id: string,
  change: Partial<VisitRow>,
  event?: { key: TimelineEventKey; by: string; at?: string },
): VisitRow {
  const current = findVisit(id)
  const next: VisitRow = {
    ...current,
    ...change,
    timeline: event
      ? [
          ...current.timeline,
          timelineEvent(event.key, event.at ?? new Date().toISOString(), event.by),
        ]
      : current.timeline,
  }
  useDb.getState().update((d) => ({ visits: d.visits.map((v) => (v.id === id ? next : v)) }))
  return next
}

export function saveImaging(id: string, change: Partial<ImagingRow>): ImagingRow {
  const next = { ...findImaging(id), ...change }
  useDb.getState().update((d) => ({
    imagingRequests: d.imagingRequests.map((r) => (r.id === id ? next : r)),
  }))
  return next
}

export function saveAnalysis(next: AnalysisRow) {
  useDb.getState().update((d) => ({
    analyses: [...d.analyses.filter((a) => a.id !== next.id), next],
  }))
}

type Message = { type: NotificationType; title: string; body: string; link?: string }

/** Sends a notification to every staff member of a role, or to one user. */
export function notify(to: { role: Role } | { userId: string }, message: Message) {
  const recipients =
    'userId' in to
      ? [to.userId]
      : db()
          .users.filter((u) => u.role === to.role)
          .map((u) => u.id)
  const createdAt = new Date().toISOString()
  useDb.getState().update((d) => ({
    notifications: [
      ...recipients.map((userId) => ({
        ...message,
        id: newId(),
        userId,
        read: false,
        createdAt,
      })),
      ...d.notifications,
    ],
  }))
}

/** How long the pretend AI service takes (demo mode: 1.5–3 s). */
export const AI_ANSWER_MS = 3000

/** Deterministic suspicion per visit so a demo run always ends the same way. */
const suspicionFor = (visitCode: string) => [78, 55, 25][Number(visitCode.slice(-5)) % 3]!

/** The seeded failing request gets no result: it waits for a retry or the admin. */
function failAnalysis(analysis: AnalysisRow) {
  const request = findImaging(analysis.imagingRequestId)
  const at = analysis.answersAt!
  saveAnalysis({
    ...analysis,
    status: 'failed',
    error: 'The analysis could not be completed.',
    answersAt: null,
  })
  saveImaging(request.id, { status: 'failed' })
  saveVisit(request.visitId, {}, { key: 'ai_failed', by: SYSTEM, at })
}

/** A fixed box on the first view when the pretend AI suspects a fracture. */
function suspectedArea(imagingRequestId: string, suspicion: number): Box[] {
  const image = db().images.find((i) => i.imagingRequestId === imagingRequestId)
  if (!image || suspicion < PRIORITY_THRESHOLDS.urgent) return []
  return [{ imageId: image.id, x: 0.45, y: 0.39, w: 0.375, h: 0.31, score: suspicion / 100 }]
}

function completeAnalysis(analysis: AnalysisRow) {
  const request = findImaging(analysis.imagingRequestId)
  const visit = findVisit(request.visitId)
  const suspicion = suspicionFor(visit.visitCode)
  const at = analysis.answersAt!
  saveAnalysis({
    ...analysis,
    status: 'completed',
    suspicion,
    region: request.bodyPart.toLowerCase(),
    boxes: suspectedArea(request.id, suspicion),
    completedAt: at,
    answersAt: null,
  })
  saveImaging(request.id, { status: 'analyzed' })
  // The visit waits until every X-ray the doctor ordered has its result.
  const open = db().imagingRequests.some((r) => r.visitId === visit.id && r.status !== 'analyzed')
  if (open || visit.status !== 'ai_processing') return

  const priority = priorityFor(suspicion)
  saveVisit(
    visit.id,
    {
      status: 'waiting_doctor',
      priority,
      prioritySetAt: at,
      dueAt: dueAtFor(priority, at),
      // The case goes back to the queue; a doctor takes it again for the review.
      assignedDoctorId: null,
    },
    { key: 'ai_completed', by: SYSTEM, at },
  )
  const patient = findPatient(visit.patientId)
  notify(
    { userId: request.requestedById },
    {
      type: 'analysis_completed',
      title: 'AI analysis ready',
      body: `AI results for ${patient.fullName}’s ${request.exam} are ready for your review.`,
      link: `/cases/${visit.id}`,
    },
  )
}

/** Runs before every request: finishes the analyses whose time has come. */
export function runDueAnalyses(now = Date.now()) {
  db()
    .analyses.filter((a) => a.answersAt && Date.parse(a.answersAt) <= now)
    .forEach((a) => (a.alwaysFails ? failAnalysis(a) : completeAnalysis(a)))
}
