/** Builds response bodies (contract schemas) from the stored rows. */
import { OPEN_STATUSES, MAX_WAIT_MINUTES } from '@/config/queue'
import { ageOf } from '@/lib/patientRecord'
import { db } from '@/store/db'
import type {
  ActivityLog,
  Analysis,
  AppNotification,
  ImagingRequest,
  Patient,
  PatientSummary,
  Visit,
  VisitSummary,
} from '@/types/models'
import type {
  ActivityLogRow,
  AnalysisRow,
  ImagingRow,
  NotificationRow,
  PatientRow,
  VisitRow,
} from '../rows'
import { notFound } from './router'

/** A copy of a row without the field only the server uses. */
function without<T extends object, K extends keyof T>(row: T, key: K): Omit<T, K> {
  const copy = { ...row }
  delete copy[key]
  return copy
}

function find<T extends { id: string }>(rows: T[], id: string, what: string): T {
  const row = rows.find((r) => r.id === id)
  if (!row) throw notFound(what)
  return row
}

export const findPatient = (id: string) => find(db().patients, id, 'Patient')
export const findVisit = (id: string) => find(db().visits, id, 'Visit')
export const findImaging = (id: string) => find(db().imagingRequests, id, 'Imaging request')

export const userName = (id: string) => db().users.find((u) => u.id === id)?.name ?? ''

export const isOpenVisit = (v: VisitRow) => OPEN_STATUSES.includes(v.status)

const hasOpenVisit = (patientId: string) =>
  db().visits.some((v) => v.patientId === patientId && isOpenVisit(v))

/** A record is incomplete without a phone number or a full emergency contact. */
const isIncomplete = (p: PatientRow) =>
  !p.phone || !p.emergencyContact?.name || !p.emergencyContact.phone

const CLINICAL_FIELDS = [
  'bloodType',
  'currentMedications',
  'pregnancyStatus',
  'pastSurgeries',
  'familyHistory',
  'smoking',
] as const

/** `clinical` keeps the fields only a doctor may see. */
export function toPatient(p: PatientRow, { clinical = false } = {}): Patient {
  const patient: Patient = {
    ...p,
    age: ageOf(p.dateOfBirth),
    hasOpenVisit: hasOpenVisit(p.id),
    isIncomplete: isIncomplete(p),
  }
  if (!clinical) CLINICAL_FIELDS.forEach((key) => delete patient[key])
  return patient
}

export function toPatientSummary(p: PatientRow): PatientSummary {
  const { id, patientCode, fullName, gender, phone, createdAt } = p
  return {
    id,
    patientCode,
    fullName,
    gender,
    phone,
    createdAt,
    age: ageOf(p.dateOfBirth),
    hasOpenVisit: hasOpenVisit(id),
    isIncomplete: isIncomplete(p),
  }
}

export function toVisitSummary(v: VisitRow): VisitSummary {
  const { id, visitCode, reasonForVisit, arrivalTime, status, priority, dueAt, aiUnavailable } = v
  return {
    id,
    visitCode,
    patient: toPatientSummary(findPatient(v.patientId)),
    reasonForVisit,
    arrivalTime,
    status,
    priority,
    dueAt,
    aiUnavailable,
    assignedDoctor: v.assignedDoctorId
      ? { id: v.assignedDoctorId, name: userName(v.assignedDoctorId) }
      : null,
  }
}

export const toVisit = (v: VisitRow): Visit => ({
  ...toVisitSummary(v),
  prioritySetAt: v.prioritySetAt,
  maxWaitMinutes: v.priority ? MAX_WAIT_MINUTES[v.priority] : null,
  fairnessApplied: v.fairnessApplied,
  disposition: v.disposition,
  completedAt: v.completedAt,
  cancelReason: v.cancelReason,
  createdBy: v.createdBy,
  timeline: v.timeline,
})

export function toAnalysis(row: AnalysisRow): Analysis {
  const copy = { ...row }
  delete copy.alwaysFails
  return without(copy, 'answersAt')
}

export function toImagingRequest(r: ImagingRow): ImagingRequest {
  const visit = findVisit(r.visitId)
  const p = findPatient(visit.patientId)
  const { requestedById, ...row } = r
  const retake = r.retake ?? null
  const analysis = db().analyses.find((a) => a.imagingRequestId === r.id)
  return {
    ...row,
    visitCode: visit.visitCode,
    patient: {
      id: p.id,
      patientCode: p.patientCode,
      fullName: p.fullName,
      dateOfBirth: p.dateOfBirth,
      age: ageOf(p.dateOfBirth),
      gender: p.gender,
    },
    requestedBy: userName(requestedById),
    waitingMinutes: Math.max(
      0,
      Math.floor((Date.now() - Date.parse(retake?.requestedAt ?? r.requestedAt)) / 60_000),
    ),
    uploadedViews: db()
      .images.filter((i) => i.imagingRequestId === r.id)
      .map((i) => i.view)
      .filter((view) => !retake?.views.includes(view)),
    verifiedAt: r.verifiedAt,
    analysisStatus: analysis?.status,
    hold: r.hold ?? null,
    remindedAt: r.remindedAt ?? null,
    retake,
  }
}

export const toNotification = (row: NotificationRow): AppNotification => without(row, 'userId')

export function toActivityLog(row: ActivityLogRow): ActivityLog {
  const actor = row.userId ? db().users.find((u) => u.id === row.userId) : undefined
  return {
    id: row.id,
    at: row.at,
    user: actor ? { id: actor.id, name: actor.name } : null,
    action: row.action,
    module: row.module,
    result: row.result,
  }
}
