import { db, useDb } from '@/store/db'
import type { Role } from '@/types/domain'
import type { AppNotification } from '@/types/models'
import { mock } from './client'

/** GET /notifications — newest first, for the signed-in role. */
export function getNotifications(role: Role): Promise<AppNotification[]> {
  return mock(() =>
    db()
      .notifications.filter((n) => n.role === role)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  )
}

/** PATCH /notifications/:id/read */
export function markNotificationRead(id: string): Promise<void> {
  return mock(() => {
    useDb.getState().update((d) => ({
      notifications: d.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }))
  })
}

/** POST /notifications/read-all */
export function markAllNotificationsRead(role: Role): Promise<void> {
  return mock(() => {
    useDb.getState().update((d) => ({
      notifications: d.notifications.map((n) => (n.role === role ? { ...n, read: true } : n)),
    }))
  })
}
