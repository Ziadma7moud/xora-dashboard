import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type FeedbackType = 'info' | 'success' | 'warning' | 'error'

const styles: Record<
  FeedbackType,
  { box: string; icon: string; title: string; Icon: typeof Info }
> = {
  info: {
    box: 'border-primary-200 bg-primary-25',
    icon: 'text-primary-600',
    title: 'text-primary-800',
    Icon: Info,
  },
  success: {
    box: 'border-green-200 bg-green-25',
    icon: 'text-green-600',
    title: 'text-green-800',
    Icon: CircleCheck,
  },
  warning: {
    box: 'border-warning-200 bg-warning-25',
    icon: 'text-warning-600',
    title: 'text-warning-800',
    Icon: TriangleAlert,
  },
  error: {
    box: 'border-error-200 bg-error-25',
    icon: 'text-error-500',
    title: 'text-error-700',
    Icon: CircleAlert,
  },
}

type AlertProps = {
  type?: FeedbackType
  title: string
  children?: ReactNode
  /** Text action, e.g. "Retry" or "View" (Figma Action=Retry). */
  actionLabel?: string
  onAction?: () => void
  onDismiss?: () => void
  /** Form-level banner (auth screens): keeps the 24px icon and 12px padding even with an action. */
  prominent?: boolean
  /** Full-width page banner (Priority Queue 2554:46854): 24px icon, 24px × 16px padding. */
  banner?: boolean
  className?: string
}

/** Inline page / form feedback (Figma "Alert"). Say what happened and what to do next. */
export function Alert({
  type = 'info',
  title,
  children,
  actionLabel,
  onAction,
  onDismiss,
  prominent,
  banner,
  className,
}: AlertProps) {
  const s = styles[type]
  const hasAction = !!actionLabel
  const compact = hasAction && !prominent && !banner
  return (
    <div
      role={type === 'error' || type === 'warning' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-lg border',
        banner ? 'px-6 py-4' : compact ? 'px-4 py-3.5' : 'px-4 py-3',
        s.box,
        className,
      )}
    >
      <s.Icon className={cn('shrink-0', compact ? 'size-5' : 'size-6', s.icon)} aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className={cn('text-14-semibold', s.title)}>{title}</p>
        {children && <div className="text-14-regular text-gray-700">{children}</div>}
      </div>
      {hasAction && (
        <button
          type="button"
          onClick={onAction}
          className={cn('shrink-0 cursor-pointer text-14-semibold hover:underline', s.title)}
        >
          {actionLabel}
        </button>
      )}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="shrink-0 cursor-pointer text-gray-500"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  )
}
