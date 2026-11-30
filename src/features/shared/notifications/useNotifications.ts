import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getNotifications, markAllNotificationsRead, markNotificationRead, queryKeys } from '@/api'
import { useAuthStore } from '@/store/authStore'

/** The signed-in user’s notifications + the two "mark as read" actions. Shared by the header panel and the page. */
export function useNotifications() {
  const userId = useAuthStore((s) => s.session?.userId) ?? ''
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: queryKeys.notifications(userId),
    queryFn: getNotifications,
    enabled: !!userId,
  })
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.notifications(userId) })
  const markOne = useMutation({ mutationFn: markNotificationRead, onSettled: invalidate })
  const markAll = useMutation({ mutationFn: markAllNotificationsRead, onSettled: invalidate })

  const items = query.data ?? []
  const unread = items.filter((n) => !n.read).length
  return { query, items, unread, markOne, markAll }
}
