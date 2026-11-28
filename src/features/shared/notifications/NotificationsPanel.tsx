import { useState } from 'react'
import { Button, EmptyState, NotificationItem, SkeletonList, Tabs } from '@/components/ui'
import {
  NOTIFICATIONS_EMPTY_TITLE,
  NOTIFICATIONS_ERROR,
  notificationsCopy,
} from '@/config/notifications'
import { cn } from '@/lib/cn'
import { timeAgo } from '@/lib/timeAgo'
import type { Role } from '@/types/domain'
import { useNotifications } from './useNotifications'

type NotificationsPanelProps = {
  role: Role
  onViewAll: () => void
  className?: string
}

/** Latest items shown in the panel body (Figma draws 4). */
const PANEL_ITEMS = 4

/**
 * Dropdown from the bell (Figma "Notification Panel v3" 2165:2427: Default / Loading / Empty / Error;
 * role overlays 4059:32852, 4059:32971, 4059:33090, 4059:33209).
 */
export function NotificationsPanel({ role, onViewAll, className }: NotificationsPanelProps) {
  const [tab, setTab] = useState<'all' | 'unread'>('all')
  const { query, items, unread, markOne, markAll } = useNotifications(role)

  const ready = query.isSuccess
  const visible = (tab === 'unread' ? items.filter((n) => !n.read) : items).slice(0, PANEL_ITEMS)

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
        <Button
          variant="text"
          disabled={!ready || unread === 0}
          loading={markAll.isPending}
          onClick={() => markAll.mutate()}
        >
          Mark all as read
        </Button>
      </div>
      <Tabs
        className="px-2"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'all', label: 'All' },
          // Loading / Empty / Error show "Unread" without a count.
          { value: 'unread', label: ready && unread > 0 ? `Unread (${unread})` : 'Unread' },
        ]}
      />
      <div className="flex flex-col">
        {query.isPending && <SkeletonList rows={PANEL_ITEMS} label="Loading notifications…" />}
        {query.isError && (
          <EmptyState
            type="error"
            className="w-full"
            title={NOTIFICATIONS_ERROR.title}
            description={NOTIFICATIONS_ERROR.message}
            action={<Button onClick={() => void query.refetch()}>Retry</Button>}
          />
        )}
        {ready && visible.length === 0 && (
          <EmptyState
            className="w-full"
            title={NOTIFICATIONS_EMPTY_TITLE}
            description={notificationsCopy[role].empty.panel}
          />
        )}
        {ready &&
          visible.map((n) => (
            <NotificationItem
              key={n.id}
              kind={n.kind}
              tag={n.tag}
              title={n.title}
              message={n.panelMessage ?? n.message}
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
