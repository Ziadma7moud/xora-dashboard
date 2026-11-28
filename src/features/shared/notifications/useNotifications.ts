import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getNotifications, markAllNotificationsRead, markNotificationRead, queryKeys } from '@/api'
import type { Role } from '@/types/domain'

/** Notifications of one role + the two "mark as read" actions. Shared by the header panel and the page. */
export function useNotifications(role: Role) {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: queryKeys.notifications(role),
    queryFn: () => getNotifications(role),
  })
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.notifications(role) })
  const markOne = useMutation({ mutationFn: markNotificationRead, onSettled: invalidate })
  const markAll = useMutation({
    mutationFn: () => markAllNotificationsRead(role),
    onSettled: invalidate,
  })

  const items = query.data ?? []
  const unread = items.filter((n) => !n.read).length
  return { query, items, unread, markOne, markAll }
}
