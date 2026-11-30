import type { NotificationCategory, NotificationKind, NotificationType, Role } from '@/types/domain'

type Look = { kind: NotificationKind; category: NotificationCategory; tag?: string }

const update: Look = { kind: 'info', category: 'update' }
const attention: Look = { kind: 'attention', category: 'attention' }

/** Tag colour and filter chip of each contract notification type. */
const LOOKS: Record<NotificationType, Look> = {
  visit_overdue: { kind: 'critical', category: 'critical' },
  analysis_failed: attention,
  system: attention,
  xray_requested: update,
  analysis_completed: update,
  visit_stage_changed: update,
  documents_ready: update,
  account_locked: { kind: 'critical', category: 'critical', tag: 'Security' },
}

/** Admin screens tag their attention items "Action needed" (Figma 4053:30414). */
export function notificationLook(type: NotificationType, role: Role): Look {
  const look = LOOKS[type]
  // Radiology draws a new request with the activity icon and no tag (Figma 4036:16716).
  if (role === 'radiographer' && type === 'xray_requested') {
    return { ...look, kind: 'activity' }
  }
  return role === 'admin' && look.category === 'attention'
    ? { ...look, tag: 'Action needed' }
    : look
}

type Action = { label: string; to: string }

/**
 * The app page for a notification `link` (an API path such as "/cases/{id}"). `undefined` when
 * the role has no page for it.
 */
export function notificationAction(link: string | undefined, role: Role): Action | undefined {
  const [, resource, id] = link?.split('/') ?? []
  if (role === 'receptionist') {
    if (resource === 'queue') return { label: 'Open priority queue', to: '/reception/queue' }
    if (resource === 'visits') return { label: 'Open visit', to: `/reception/visits/${id}` }
  }
  if (role === 'radiographer' && resource === 'imaging-requests') {
    return { label: 'Open request', to: `/radiology/requests/${id}` }
  }
  // The doctor case page is not built yet.
  if (role === 'doctor' && resource === 'cases') {
    return { label: 'Open case', to: '/doctor/cases' }
  }
  if (role === 'admin' && resource === 'users') {
    return { label: 'Review account', to: '/admin/users' }
  }
  return undefined
}

type NotificationsCopy = {
  /** Page subtitle under "Notifications". */
  subtitle: string
  /** Empty-state text; the header panel uses only the first sentence. */
  empty: { panel: string; page: string }
  /** Labels of the role-specific filter chips, in Figma order (after All / Unread). */
  filters: { category: NotificationCategory; label: string }[]
}

const queueEmpty = {
  panel: 'No queue alerts or case updates right now.',
  page: 'No queue alerts or case updates right now. New notifications will appear here.',
}

/** Per-role copy from the four Figma "Notifications" pages (Default and Empty frames). */
export const notificationsCopy: Record<Role, NotificationsCopy> = {
  receptionist: {
    subtitle: 'Queue alerts, case updates and reminders for your shift.',
    empty: queueEmpty,
    filters: [
      { category: 'critical', label: 'Critical' },
      { category: 'attention', label: 'Needs attention' },
      { category: 'update', label: 'Updates' },
    ],
  },
  radiographer: {
    subtitle: 'Imaging requests, upload alerts and AI analysis updates.',
    empty: queueEmpty,
    // No "Critical" chip: radiology has no priority (the Figma filter is deprecated).
    filters: [
      { category: 'attention', label: 'Failed' },
      { category: 'update', label: 'Updates' },
    ],
  },
  doctor: {
    subtitle: 'Queue alerts, results ready for review and case updates.',
    empty: queueEmpty,
    filters: [
      { category: 'critical', label: 'Critical' },
      { category: 'attention', label: 'Needs attention' },
      { category: 'update', label: 'Updates' },
    ],
  },
  admin: {
    subtitle: 'Security alerts, account requests and system updates.',
    empty: {
      panel: 'No security alerts or account requests right now.',
      page: 'No security alerts or account requests right now. New notifications will appear here.',
    },
    filters: [
      { category: 'critical', label: 'Security' },
      { category: 'attention', label: 'Action needed' },
      { category: 'update', label: 'Updates' },
    ],
  },
}

export const NOTIFICATIONS_EMPTY_TITLE = 'You’re all caught up'
export const NOTIFICATIONS_ERROR = {
  title: 'Could not load notifications',
  message: 'We could not reach the server. Check your connection and try again.',
}
