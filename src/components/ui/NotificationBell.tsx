import { Bell } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

type NotificationBellProps = Omit<ComponentProps<'button'>, 'children'> & {
  /** Unread count; shows "9+" above 9 and nothing at 0. */
  count?: number
  /** Panel is showing (Figma State=Open). */
  open?: boolean
}

/** Header bell with unread badge (Figma "Notification Bell"). */
export function NotificationBell({
  count = 0,
  open = false,
  disabled,
  className,
  ...props
}: NotificationBellProps) {
  const badge = count > 9 ? '9+' : count > 0 ? String(count) : null
  return (
    <button
      type="button"
      aria-label={badge ? `Notifications, ${count} unread` : 'Notifications'}
      aria-expanded={open}
      aria-haspopup="dialog"
      disabled={disabled}
      className={cn(
        'relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors',
        'focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary-200',
        open
          ? 'border-primary-300 bg-primary-50 text-primary-700'
          : 'border-gray-100 bg-gray-25 text-gray-700 hover:bg-gray-50',
        'disabled:cursor-not-allowed disabled:border-gray-50 disabled:bg-gray-50 disabled:text-gray-200',
        className,
      )}
      {...props}
    >
      <Bell className="size-6" aria-hidden />
      {badge && (
        <span
          aria-hidden
          className={cn(
            'absolute -top-[9px] left-[21px] flex h-[18px] items-center justify-center rounded-[9px] border-2 border-gray-25 px-[5px] text-12-semibold text-error-25',
            disabled ? 'bg-gray-200' : 'bg-error-500',
          )}
        >
          {badge}
        </span>
      )}
    </button>
  )
}
