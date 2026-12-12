/** Visits and the queue: open, list, take (assign), start review, cancel. */
import { daysAgo } from '@/lib/dates'
import { db, useDb } from '@/store/db'
import type { VisitRow } from '../rows'
import { newId } from '../ids'
import { timelineEvent } from '../timeline'
import { notify, saveVisit } from './effects'
import { queueResponse } from './queueRules'
import { conflict, created, ok, paginate, requireFields, route } from './router'
import { findPatient, findVisit, isOpenVisit, toVisit, toVisitSummary } from './views'
import { logActivity } from './activity'

export const visitRoutes = [
  route('GET', '/visits', ['receptionist', 'doctor'], ({ query, user }) => {
    const rows = db()
      .visits.filter(
        (v) =>
          (!query.status || v.status === query.status) &&
          (!query.priority || v.priority === query.priority) &&
          (query.assignedTo !== 'me' || v.assignedDoctorId === user!.id) &&
          (query.date !== 'today' || daysAgo(v.arrivalTime) === 0),
      )
      .sort((a, b) => b.arrivalTime.localeCompare(a.arrivalTime))
    return paginate(rows.map(toVisitSummary), query)
  }),

  // Confirming the visit puts the patient in the doctor queue: registered, no priority.
  route('POST', '/visits', ['receptionist'], ({ body, user }) => {
    const input = body as { patientId: string; reasonForVisit: string }
    requireFields(input, ['patientId', 'reasonForVisit'])
    const patient = findPatient(input.patientId)
    const { visits } = db()
    if (visits.some((v) => v.patientId === patient.id && isOpenVisit(v))) {
      throw conflict('Patient already has an open visit')
    }
    const last = Math.max(0, ...visits.map((v) => Number(v.visitCode.split('-')[2]) || 0))
    const now = new Date().toISOString()
    const visit: VisitRow = {
      id: newId(),
      visitCode: `ER-2026-${String(last + 1).padStart(5, '0')}`,
      patientId: patient.id,
      reasonForVisit: input.reasonForVisit.trim(),
      arrivalTime: now,
      status: 'registered',
      priority: null,
      prioritySetAt: null,
      dueAt: null,
      fairnessApplied: false,
      aiUnavailable: false,
      disposition: null,
      completedAt: null,
      cancelReason: null,
      createdBy: user!.name,
      assignedDoctorId: null,
      timeline: [timelineEvent('visit_created', now, user!.name)],
    }
    useDb.getState().update((d) => ({ visits: [...d.visits, visit] }))
    logActivity(user, 'visits', `Opened visit ${visit.visitCode}`)
    return created(toVisit(visit))
  }),

  route('GET', '/visits/{id}', ['receptionist', 'radiographer', 'doctor', 'admin'], ({ params }) =>
    ok(toVisit(findVisit(params.id!))),
  ),

  route('POST', '/visits/{id}/cancel', ['receptionist', 'doctor'], ({ params, body, user }) => {
    requireFields(body as object, ['reason'])
    const visit = findVisit(params.id!)
    if (!isOpenVisit(visit)) throw conflict('The visit is already closed')
    const cancelReason = (body as { reason: string }).reason
    logActivity(user, 'visits', `Cancelled visit ${visit.visitCode}`)
    return ok(
      toVisit(
        saveVisit(
          visit.id,
          { status: 'cancelled', cancelReason },
          { key: 'cancelled', by: user!.name },
        ),
      ),
    )
  }),

  // Used for the first exam (registered) and for the review after the AI (waiting_doctor).
  route('POST', '/visits/{id}/assign', ['doctor'], ({ params, user }) => {
    const visit = findVisit(params.id!)
    if (visit.assignedDoctorId && visit.assignedDoctorId !== user!.id) {
      throw conflict('Another doctor already took this case')
    }
    if (visit.status !== 'registered' && visit.status !== 'waiting_doctor') {
      throw conflict('This visit is not waiting for a doctor')
    }
    const next = saveVisit(
      visit.id,
      { status: 'called', assignedDoctorId: user!.id },
      { key: 'assigned', by: user!.name },
    )
    notify(
      { role: 'receptionist' },
      {
        type: 'visit_stage_changed',
        title: 'Patient called',
        body: `${findPatient(visit.patientId).fullName} was called by the doctor.`,
        link: `/visits/${visit.id}`,
      },
    )
    return ok(toVisit(next))
  }),

  route('POST', '/visits/{id}/start-review', ['doctor'], ({ params, user }) => {
    const visit = findVisit(params.id!)
    if (visit.assignedDoctorId !== user!.id || visit.status !== 'called') {
      throw conflict('Take the case before starting the review')
    }
    return ok(
      toVisit(
        saveVisit(visit.id, { status: 'in_review' }, { key: 'review_started', by: user!.name }),
      ),
    )
  }),

  route('GET', '/queue', ['receptionist', 'doctor'], ({ query }) =>
    ok(queueResponse(query.filter ? String(query.filter) : 'all')),
  ),
]
