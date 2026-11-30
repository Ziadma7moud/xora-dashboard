import { useNavigate } from 'react-router'
import { Button } from '@/components/ui'
import { notificationAction } from '@/config/notifications'
import { formatDayTimeInline } from '@/lib/dates'
import type { Role } from '@/types/domain'
import type { AppNotification } from '@/types/models'

type Props = {
  role: Role
  notification: AppNotification
  marking: boolean
  onMarkRead: () => void
}

/** Right-hand "Notification details" card (Figma 4025:7388). */
export function NotificationDetailsCard({ role, notification: n, marking, onMarkRead }: Props) {
  const navigate = useNavigate()
  const action = notificationAction(n.link, role)
  const open = action ? () => navigate(action.to) : undefined

  return (
    <section
      aria-label="Notification details"
      className="flex min-w-0 flex-col items-start gap-4 rounded-xl border border-gray-100 bg-gray-25 p-6"
    >
      <p className="text-14-semibold text-gray-500">Notification details</p>
      {open ? (
        <button
          type="button"
          onClick={open}
          className="cursor-pointer text-left text-20-semibold text-gray-800 hover:underline"
        >
          {n.title}
        </button>
      ) : (
        <h2 className="text-20-semibold text-gray-800">{n.title}</h2>
      )}
      <p className="max-w-[300px] text-14-regular text-gray-600">{n.body}</p>

      <div className="flex w-full flex-col gap-2">
        {action && (
          <Button className="w-full" onClick={open}>
            {action.label}
          </Button>
        )}
        <Button
          variant="neutral"
          className="w-full"
          disabled={n.read}
          loading={marking}
          onClick={onMarkRead}
        >
          Mark as read
        </Button>
      </div>
      <p className="text-12-regular text-gray-400">Received {formatDayTimeInline(n.createdAt)}</p>
    </section>
  )
}
