/**
 * Shared enums. API values come from the contract (`docs/api/openapi.yaml`, generated into
 * `api.d.ts`); the rest are UI-only variants of Figma components.
 */
import type { components } from './api'

type Schema = components['schemas']

export type Role = Schema['StaffRole']
export type Priority = Schema['Priority']
export type VisitStatus = Schema['VisitStatus']
export type ImagingStatus = Schema['ImagingStatus']
export type AnalysisStatus = Schema['AnalysisStatus']
export type UserStatus = Schema['UserStatus']
export type Gender = Schema['Gender']
export type View = Schema['View']
export type BloodType = Schema['BloodType']
export type PregnancyStatus = Schema['PregnancyStatus']
export type Smoking = Schema['Smoking']
export type Side = Schema['Side']
export type Severity = Schema['Severity']
export type Disposition = Schema['Disposition']
export type AiComparison = Schema['AiComparison']
export type MedicationRoute = Schema['Route']
export type ErrorCode = Schema['ErrorResponse']['error']['code']
export type NotificationType = NonNullable<Schema['Notification']['type']>

/** Variants of the Figma "Status Badge". Derived from visit / imaging statuses (`lib/status.ts`). */
export type BadgeStatus =
  | 'waiting'
  | 'called'
  | 'being-reviewed'
  | 'completed'
  | 'cancelled'
  | 'missing-information'
  | 'imaging-pending'
  | 'ai-processing'
  | 'ai-completed'
  | 'ai-failed'
  | 'reanalysis-required'
  | 'overdue'

/** Figma "Account Status Badge"; `locked` is also the "Failed" chip on System Activity. */
export type AccountStatus = UserStatus | 'locked'

export type TimerState = 'normal' | 'almost-due' | 'overdue' | 'stopped'

export type NotificationKind = 'critical' | 'urgent' | 'normal' | 'attention' | 'activity' | 'info'

/** Filter-chip bucket on the Notifications page (labels differ per role). */
export type NotificationCategory = 'critical' | 'attention' | 'update'
