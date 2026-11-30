import { Activity, CircleAlert, CircleCheck, Clock, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { NotificationKind } from '@/types/domain'

const kinds: Record<
  NotificationKind,
  { circle: string; Icon: typeof Clock; tag?: { label: string; box: string } }
> = {
  critical: {
    circle: 'bg-error-50 text-error-500',
    Icon: TriangleAlert,
    tag: { label: 'Critical', box: 'bg-error-500 text-error-25' },
  },
  urgent: {
    circle: 'bg-warning-100 text-warning-800',
    Icon: Clock,
    tag: { label: 'Urgent', box: 'border border-warning-400 bg-warning-100 text-warning-800' },
  },
  normal: {
    circle: 'bg-primary-50 text-primary-700',
    Icon: Activity,
    tag: { label: 'Normal', box: 'border border-green-300 bg-green-50 text-green-700' },
  },
  attention: {
    circle: 'bg-warning-100 text-warning-800',
    Icon: CircleAlert,
    tag: {
      label: 'Needs attention',
      box: 'border border-warning-400 bg-warning-100 text-warning-800',
    },
  },
  activity: { circle: 'bg-primary-50 text-primary-700', Icon: Activity },
  info: { circle: 'bg-green-50 text-green-600', Icon: CircleCheck },
}

type NotificationItemProps = {
  kind: NotificationKind
  /** Overrides the urgency tag text (e.g. "Security", "Action needed"); the kind keeps its colours. */
  tag?: string
  title: string
  message: string
  /** Relative time, e.g. "2 min", "1 h". */
  time: string
  read?: boolean
  selected?: boolean
  onClick?: () => void
  onMarkRead?: () => void
  className?: string
}

/**
 * Notification row (Figma "Notification Item v3"). Unread = dot + bold title + "Mark as read".
 * Selected adds the left accent bar; a selected unread item keeps its dot and action (Admin / Doctor frames).
 */
export function NotificationItem({
  kind,
  tag,
  title,
  message,
  time,
  read = false,
  selected = false,
  onClick,
  onMarkRead,
  className,
}: NotificationItemProps) {
  const k = kinds[kind]
  const TagIcon = k.Icon
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-pressed={onClick ? selected : undefined}
      onKeyDown={(e) => {
        if (onClick && e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onClick()
        }
      }}
      className={cn(
        'flex items-start gap-3 border-b px-4 py-3.5 text-left transition-colors',
        'focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary-200',
        onClick && 'cursor-pointer',
        selected
          ? 'border-l-3 border-b-gray-50 border-l-primary-500 bg-primary-50'
          : cn('border-gray-50 hover:bg-primary-25', !read && 'bg-primary-25'),
        className,
      )}
    >
      <span className="flex h-[22px] w-2 shrink-0 items-center" aria-hidden>
        {!read && <span className="size-2 rounded-full bg-primary-500" />}
      </span>
      <span
        className={cn('flex size-9 shrink-0 items-center justify-center rounded-full', k.circle)}
        aria-hidden
      >
        <k.Icon className="size-[18px]" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2">
          <p
            className={cn(
              'min-w-0 flex-1 text-gray-800',
              read ? 'text-14-medium' : 'text-14-semibold',
            )}
          >
            {title}
          </p>
          <p className="shrink-0 text-12-regular text-gray-500">{time}</p>
        </div>
        <p className="text-14-regular text-gray-700">{message}</p>
        <div className="flex items-center gap-2">
          {k.tag && (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-12-semibold',
                k.tag.box,
              )}
            >
              <TagIcon className="size-3" aria-hidden />
              {tag ?? k.tag.label}
            </span>
          )}
          <span className="flex-1" />
          {read ? (
            <span className="text-12-regular text-gray-500">Read</span>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onMarkRead?.()
              }}
              className="cursor-pointer text-12-semibold text-primary-700 hover:underline"
            >
              Mark as read
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
