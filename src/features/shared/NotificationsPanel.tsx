import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { getNotifications, markAllNotificationsRead, markNotificationRead, queryKeys } from '@/api'
import { Alert, Button, EmptyState, NotificationItem, SkeletonList, Tabs } from '@/components/ui'
import { cn } from '@/lib/cn'
import { timeAgo } from '@/lib/timeAgo'
import type { Role } from '@/types/domain'

type NotificationsPanelProps = {
  role: Role
  onViewAll: () => void
  className?: string
}

/** Dropdown from the bell (Figma "Notification Panel v3" / overlay 4059:32852). */
export function NotificationsPanel({ role, onViewAll, className }: NotificationsPanelProps) {
  const [tab, setTab] = useState<'all' | 'unread'>('all')
  const queryClient = useQueryClient()
  const query = useQuery({ queryKey: queryKeys.notifications(role), queryFn: () => getNotifications(role) })
  const invalidate = () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications(role) })
  const markOne = useMutation({ mutationFn: markNotificationRead, onSuccess: invalidate })
  const markAll = useMutation({ mutationFn: () => markAllNotificationsRead(role), onSuccess: invalidate })

  const items = query.data ?? []
  const unread = items.filter((n) => !n.read).length
  const visible = (tab === 'unread' ? items.filter((n) => !n.read) : items).slice(0, 4)

  return (
    <div
      role="dialog"
      aria-label="Notifications"
      className={cn(
        'flex w-[440px] flex-col overflow-hidden rounded-xl border border-gray-100 bg-gray-25 shadow-cardshadow',
        className,
      )}
    >
      <div className="flex items-center gap-2 pt-3.5 pr-3 pb-2.5 pl-4">
        <p className="min-w-0 flex-1 text-16-semibold text-gray-800">Notifications</p>
        <Button variant="text" disabled={unread === 0} loading={markAll.isPending} onClick={() => markAll.mutate()}>
          Mark all as read
        </Button>
      </div>
      <Tabs
        className="px-2"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'all', label: 'All' },
          { value: 'unread', label: `Unread (${unread})` },
        ]}
      />
      <div className="flex flex-col">
        {query.isPending && <SkeletonList rows={4} label="Loading notifications…" />}
        {query.isError && (
          <div className="p-4">
            <Alert type="error" title="Could not load notifications" actionLabel="Retry" onAction={() => query.refetch()}>
              {query.error.message}
            </Alert>
          </div>
        )}
        {query.isSuccess && visible.length === 0 && (
          <EmptyState
            className="w-full"
            title={tab === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            description="New alerts will appear here."
          />
        )}
        {visible.map((n) => (
          <NotificationItem
            key={n.id}
            kind={n.kind}
            title={n.title}
            message={n.message}
            time={timeAgo(n.createdAt)}
            read={n.read}
            onMarkRead={() => markOne.mutate(n.id)}
          />
        ))}
      </div>
      <div className="flex border-t border-gray-50 px-3 pt-2.5 pb-3">
        <Button variant="neutral" className="flex-1" onClick={onViewAll}>
          View all notifications
        </Button>
      </div>
    </div>
  )
}
