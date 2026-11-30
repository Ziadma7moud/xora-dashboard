import { Fragment } from 'react'
import { NotificationItem } from '@/components/ui'
import { notificationLook } from '@/config/notifications'
import { dayLabel } from '@/lib/dates'
import { timeAgo } from '@/lib/timeAgo'
import type { Role } from '@/types/domain'
import type { AppNotification } from '@/types/models'

type Props = {
  role: Role
  items: AppNotification[]
  /** Unread count shown on the first group header ("3 unread"). */
  unread: number
  selectedId: string | undefined
  onSelect: (id: string) => void
  onMarkRead: (id: string) => void
}

/** "Notification list" card: items grouped by day (Figma 4025:7241). */
export function NotificationList({ role, items, unread, selectedId, onSelect, onMarkRead }: Props) {
  const groups: { label: string; items: AppNotification[] }[] = []
  for (const n of items) {
    const label = dayLabel(n.createdAt)
    const group = groups.at(-1)
    if (group?.label === label) group.items.push(n)
    else groups.push({ label, items: [n] })
  }

  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-gray-100 bg-gray-25 p-4">
      {groups.map((group, index) => (
        <Fragment key={group.label}>
          <div className="flex items-center justify-between px-2 pb-2">
            <p className="text-14-semibold text-gray-500">{group.label}</p>
            {index === 0 && <p className="text-12-medium text-primary-500">{unread} unread</p>}
          </div>
          {group.items.map((n) => (
            <NotificationItem
              key={n.id}
              {...notificationLook(n.type, role)}
              title={n.title}
              message={n.body}
              time={timeAgo(n.createdAt)}
              read={n.read}
              selected={n.id === selectedId}
              onClick={() => onSelect(n.id)}
              onMarkRead={() => onMarkRead(n.id)}
            />
          ))}
        </Fragment>
      ))}
    </div>
  )
}
