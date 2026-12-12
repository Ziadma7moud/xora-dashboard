/**
 * What the mock "server" stores. Responses are built from these rows in `server/views.ts`, so
 * derived fields (age, open visit, waiting minutes) are never saved.
 */
import type {
  Analysis,
  AppNotification,
  Diagnosis,
  ImagingRequest,
  ImagingRequestInput,
  Patient,
  Permission,
  Prescription,
  Report,
  Visit,
  XrayImage,
} from '@/types/models'
import type { ImagingStatus, Role } from '@/types/domain'

export type AccountRow = { userId: string; email: string; password: string }

export type PatientRow = Omit<Patient, 'age' | 'hasOpenVisit' | 'isIncomplete'>

export type VisitRow = Pick<
  Visit,
  | 'id'
  | 'visitCode'
  | 'reasonForVisit'
  | 'arrivalTime'
  | 'status'
  | 'priority'
  | 'dueAt'
  | 'prioritySetAt'
  | 'fairnessApplied'
  | 'aiUnavailable'
  | 'disposition'
  | 'completedAt'
  | 'cancelReason'
  | 'createdBy'
  | 'timeline'
> & { patientId: string; assignedDoctorId: string | null }

export type ImagingRow = ImagingRequestInput & {
  id: string
  visitId: string
  status: ImagingStatus
  requestedById: string
  requestedAt: string
  verifiedAt: string | null
  /** A reported identity mismatch, until the patient is verified. */
  hold?: ImagingRequest['hold']
  remindedAt?: string | null
  retake?: ImagingRequest['retake']
}

export type XrayImageRow = XrayImage

export type DiagnosisRow = Diagnosis
export type ReportRow = Report
export type PrescriptionRow = Prescription

export type AnalysisRow = Analysis & {
  /** When the pretend AI service answers; `null` = it stays as seeded. */
  answersAt: string | null
  /** Seeded failing request: the pretend AI fails it, on every retry too. */
  alwaysFails?: boolean
}

export type NotificationRow = AppNotification & { userId: string }

/** One line of the admin's audit log. `userId` is `null` for the system's own steps. */
export type ActivityLogRow = {
  id: string
  at: string
  userId: string | null
  module: string
  action: string
  result: 'success' | 'failed'
}

/** A role's saved permissions; name, description and locked permissions are fixed by the system. */
export type RoleRow = { key: Role; permissions: Permission[] }
