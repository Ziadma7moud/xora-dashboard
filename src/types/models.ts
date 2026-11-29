import type {
  AccountStatus,
  CaseStatus,
  NotificationCategory,
  NotificationKind,
  Priority,
  Role,
  TimerState,
} from './domain'

/** Personal and work details shown on My Profile (Figma 4026:7619). */
export type StaffProfile = {
  /** e.g. "EMP-1042" */
  staffId: string
  /** e.g. "010 1234 5678" */
  phone: string
  language: 'English'
  /** Department as shown on the profile, e.g. "Emergency · Reception". */
  department: string
  /** e.g. "Morning · 08:00–16:00" */
  shift: string
  /** ISO date the staff member joined. */
  joinedAt: string
  lastLoginAt: string
  /** Browser + OS of the current session, e.g. "Chrome on Windows". */
  sessionDevice: string
  passwordChangedAt: string
  /** Last time the profile was saved. */
  updatedAt: string
}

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
  profile: StaffProfile
}

/** Person to call about the patient (Figma "Contact information"). */
export type EmergencyContact = { name: string; phone: string }

export type Patient = {
  /** e.g. "PT-004182" */
  id: string
  name: string
  /** ISO date `YYYY-MM-DD`; the age shown everywhere is derived from it. */
  dateOfBirth: string
  sex: 'Male' | 'Female'
  phone: string
  /** 14-digit national ID; children may not have one (shown as "—"). */
  nationalId?: string
  emergencyContact?: EmergencyContact
  /** Recorded at registration; empty = "No known allergies". */
  allergies?: string
  /** Recorded at registration; empty = "None reported". */
  conditions?: string
  /** Missing details make the record incomplete, e.g. "Emergency contact". Kept in sync by the API. */
  missing: string[]
  registeredAt: string
  /** Staff member who registered the patient (Record activity card). */
  registeredBy?: string
  /** Last time the record was edited. */
  updatedAt?: string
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
  /** Staff member who created the visit ("Created by Mona Fathy (Receptionist)"). */
  createdBy?: string
  /** When the system assigned the priority ("Priority assigned 09:52 · By the system"). */
  priorityAssignedAt?: string
  /**
   * `false` = the visit was saved but adding it to the priority queue failed
   * (Figma "Visit created queue not updated" 2549:48506). Missing = in the queue.
   */
  queued?: boolean
  /** Imaging exam, e.g. "Wrist X-ray". */
  exam?: string
  /** Views requested, e.g. "AP + Lateral · Left". */
  views?: string
  /** Body part, e.g. "Distal radius / wrist" (Imaging Request Details). */
  bodyPart?: string
  /** "Clinical note from doctor" on the imaging request. */
  clinicalNote?: string
  /** "Positioning instructions" for the radiology technician. */
  positioning?: string
  /** Radiology confirmed the patient's identity before imaging ("Verified by Omar Nabil at 10:31"). */
  verification?: { at: string; by: string }
  /**
   * Radiology reported that the wristband did not match the request. The request is paused
   * (status "Missing information") until reception and the doctor fix the patient record.
   */
  identityMismatch?: { scannedId: string; at: string; by: string }
  /** Doctor who requested the imaging and receives the case ("Requested by Dr. Karim Adel"). */
  assignedDoctorId?: string
  /** When the X-rays were uploaded (Radiology "uploaded 10:38"); AI analysis starts then. */
  uploadedAt?: string
  /** When the doctor opened the case — stops the waiting timer ("Seen after 01:40"). */
  reviewStartedAt?: string
  /** When the doctor completed the case. */
  completedAt?: string
}

/**
 * An X-ray upload that did not finish (Radiology dashboard "Upload alerts":
 * "chest_pa.jpg for Nour Hassan was not saved."). Removed when retried or dismissed.
 */
export type UploadAlert = {
  id: string
  visitId: string
  fileName: string
  createdAt: string
}

/** Right-hand "Notification details" card on the Notifications page. */
export type NotificationDetails = {
  description: string
  priority?: Priority
  timer?: { state: TimerState; label: string }
  /** Info fields, shown two per row. */
  fields: { label: string; value: string }[]
  /** Primary button, e.g. "Open priority queue". */
  action?: { label: string; to: string }
}

export type AppNotification = {
  id: string
  /** Role that receives it. */
  role: Role
  kind: NotificationKind
  /** Overrides the urgency tag text, e.g. "Security" / "Action needed" (Admin). */
  tag?: string
  /** Which filter chip counts it (besides All / Unread). */
  category?: NotificationCategory
  title: string
  /** Full text, shown on the Notifications page. */
  message: string
  /** Shorter text for the header panel; falls back to `message`. */
  panelMessage?: string
  createdAt: string
  read: boolean
  details?: NotificationDetails
}

/** Signed-in session (stored in localStorage by the auth store). */
export type Session = { userId: string; role: Role }
