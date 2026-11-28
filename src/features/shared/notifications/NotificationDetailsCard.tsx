import { useNavigate } from 'react-router'
import { Button, InfoField, PriorityBadge, WaitingTimer } from '@/components/ui'
import { formatDayTimeInline } from '@/lib/dates'
import type { AppNotification } from '@/types/models'

type Props = {
  notification: AppNotification
  marking: boolean
  onMarkRead: () => void
}

/** Right-hand "Notification details" card (Figma 4025:7388). */
export function NotificationDetailsCard({ notification: n, marking, onMarkRead }: Props) {
  const navigate = useNavigate()
  const details = n.details
  const action = details?.action
  const open = action ? () => navigate(action.to) : undefined
  // Info fields are drawn two per row.
  const rows = []
  for (let i = 0; i < (details?.fields.length ?? 0); i += 2)
    rows.push(details!.fields.slice(i, i + 2))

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
      <p className="max-w-[300px] text-14-regular text-gray-600">
        {details?.description ?? n.message}
      </p>

      {(details?.priority || details?.timer) && (
        <div className="flex items-start gap-2">
          {details.priority && <PriorityBadge level={details.priority} />}
          {details.timer && (
            <WaitingTimer state={details.timer.state} label={details.timer.label} />
          )}
        </div>
      )}

      {rows.length > 0 && (
        <div className="flex flex-col gap-4">
          {rows.map((row) => (
            <div key={row[0]!.label} className="flex gap-6">
              {row.map((f) => (
                <InfoField key={f.label} label={f.label} value={f.value} />
              ))}
            </div>
          ))}
        </div>
      )}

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
