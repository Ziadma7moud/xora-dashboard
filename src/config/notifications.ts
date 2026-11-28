import type { NotificationCategory, Role } from '@/types/domain'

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
  radiology: {
    subtitle: 'Imaging requests, upload alerts and AI analysis updates.',
    empty: queueEmpty,
    filters: [
      { category: 'critical', label: 'Critical' },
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
