import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useToastStore } from '@/store/toastStore'
import type { FeedbackType } from './Alert'

const icons: Record<FeedbackType, { Icon: typeof Info; color: string }> = {
  info: { Icon: Info, color: 'text-primary-200' },
  success: { Icon: CircleCheck, color: 'text-green-200' },
  warning: { Icon: TriangleAlert, color: 'text-warning-200' },
  error: { Icon: CircleAlert, color: 'text-error-200' },
}

type ToastProps = {
  type?: FeedbackType
  title: string
  message?: string
  onDismiss?: () => void
  className?: string
}

/** Temporary confirmation, dark surface, 400px (Figma "Toast"). */
export function Toast({ type = 'info', title, message, onDismiss, className }: ToastProps) {
  const { Icon, color } = icons[type]
  return (
    <div
      role={type === 'error' || type === 'warning' ? 'alert' : 'status'}
      className={cn(
        'flex w-[400px] items-center gap-3 rounded-lg bg-gray-800 px-4 py-3',
        className,
      )}
    >
      <Icon className={cn('size-5 shrink-0', color)} aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-14-semibold text-gray-25">{title}</p>
        {message && <p className="text-12-regular text-gray-100">{message}</p>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="shrink-0 cursor-pointer text-gray-100"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  )
}

/** Renders queued toasts top-right, 16px under the 105px App Header (Figma 4026:8143). Mount once in the app shell. */
export function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  const dismiss = useToastStore((s) => s.dismiss)
  return (
    <div className="pointer-events-none fixed top-[121px] right-6 z-50 flex flex-col gap-3">
      {toasts.map((t) => (
        <Toast
          key={t.id}
          type={t.type}
          title={t.title}
          message={t.message}
          onDismiss={() => dismiss(t.id)}
          className="pointer-events-auto"
        />
      ))}
    </div>
  )
}
