/** Shared domain enums used by UI components and the API layer. */

export type Role = 'receptionist' | 'radiology' | 'doctor' | 'admin'

export type Priority = 'critical' | 'urgent' | 'normal'

export type CaseStatus =
  | 'waiting'
  | 'called'
  | 'being-reviewed'
  | 'completed'
  | 'missing-information'
  | 'imaging-pending'
  | 'ai-processing'
  | 'ai-completed'
  | 'ai-failed'
  | 'overdue'

export type AccountStatus = 'active' | 'inactive' | 'pending-invite' | 'locked'

export type TimerState = 'normal' | 'almost-due' | 'overdue' | 'stopped'

export type NotificationKind = 'critical' | 'urgent' | 'normal' | 'attention' | 'info'

/** Filter-chip bucket on the Notifications page (labels differ per role). */
export type NotificationCategory = 'critical' | 'attention' | 'update'
