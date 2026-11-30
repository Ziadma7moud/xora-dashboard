import type { AppNotification } from '@/types/models'
import { request, requestAll } from './client'

/** GET /notifications — own notifications, newest first. */
export const getNotifications = () => requestAll<AppNotification>('/notifications')

/** PATCH /notifications/{id}/read */
export const markNotificationRead = (id: string) => request('PATCH', `/notifications/${id}/read`)

/** PATCH /notifications/read-all */
export const markAllNotificationsRead = () => request('PATCH', '/notifications/read-all')
