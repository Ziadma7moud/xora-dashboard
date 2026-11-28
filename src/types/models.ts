import type { AccountStatus, CaseStatus, NotificationKind, Priority, Role } from './domain'

/** Staff member (also the signed-in user). */
export type Staff = {
  id: string
  name: string
  /** Work e-mail shown in the account menu and staff list. */
  email: string
  role: Role
  /** Job title shown under the name in the App Header, e.g. "Emergency Physician". */
  title: string
  department: string
  status: AccountStatus
  lastActive: string
}

export type Patient = {
  /** e.g. "PT-004182" */
  id: string
  name: string
  age: number
  sex: 'Male' | 'Female'
  phone: string
  /** Missing details make the record incomplete, e.g. "Emergency contact". */
  missing: string[]
  registeredAt: string
}

/** Emergency visit — one ER case. */
export type Visit = {
  /** e.g. "ER-2026-00418" */
  id: string
  patientId: string
  complaint: string
  /** `null` = "Awaiting priority" (before AI / triage). */
  priority: Priority | null
  status: CaseStatus
  arrivedAt: string
  /** Imaging exam, e.g. "Wrist X-ray". */
  exam?: string
  /** Views requested, e.g. "AP + Lateral · Left". */
  views?: string
  assignedDoctorId?: string
}

export type AppNotification = {
  id: string
  /** Role that receives it. */
  role: Role
  kind: NotificationKind
  title: string
  message: string
  createdAt: string
  read: boolean
  /** Optional in-app link. */
  href?: string
}

/** Signed-in session (stored in localStorage by the auth store). */
export type Session = { userId: string; role: Role }
