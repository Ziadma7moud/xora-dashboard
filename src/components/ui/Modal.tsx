import {
  CircleAlert,
  CircleCheck,
  Info,
  LoaderCircle,
  LogOut,
  TriangleAlert,
  X,
} from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/cn'

export type ModalTone =
  'info' | 'loading' | 'destructive' | 'success' | 'failure' | 'warning' | 'logout'

const tones: Record<ModalTone, { circle: string; icon: ReactNode }> = {
  info: {
    circle: 'bg-primary-50',
    icon: <Info className="size-8 text-primary-600" strokeWidth={1.25} />,
  },
  loading: {
    circle: 'bg-primary-50',
    icon: <LoaderCircle className="size-8 animate-spin text-primary-600" strokeWidth={1.25} />,
  },
  destructive: {
    circle: 'bg-error-50',
    icon: <TriangleAlert className="size-8 text-error-500" strokeWidth={1.25} />,
  },
  success: {
    circle: 'bg-green-50',
    icon: <CircleCheck className="size-8 text-green-600" strokeWidth={1.25} />,
  },
  failure: {
    circle: 'bg-error-50',
    icon: <CircleAlert className="size-8 text-error-500" strokeWidth={1.25} />,
  },
  warning: {
    circle: 'bg-warning-100',
    icon: <TriangleAlert className="size-8 text-warning-600" strokeWidth={1.25} />,
  },
  logout: {
    circle: 'bg-primary-50',
    icon: <LogOut className="size-8 text-primary-600" strokeWidth={1.25} />,
  },
}

/** Tones whose Figma header is 100px tall (icon bottom-aligned); the rest use 80px. */
const TALL: ModalTone[] = ['destructive', 'success', 'failure', 'logout']

type ModalPanelProps = {
  tone?: ModalTone
  title: string
  description?: ReactNode
  /** Footer buttons, right-aligned. */
  actions?: ReactNode
  onClose?: () => void
  className?: string
}

/** The 440px dialog card itself (Figma "Modal"). Use `Modal` to show it over a scrim. */
export function ModalPanel({
  tone = 'info',
  title,
  description,
  actions,
  onClose,
  className,
}: ModalPanelProps) {
  const t = tones[tone]
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className={cn(
        'relative flex w-[440px] flex-col gap-4 rounded-xl border border-gray-50 bg-gray-25 p-6',
        className,
      )}
    >
      <div className={cn('flex items-end', TALL.includes(tone) ? 'h-[100px]' : 'h-20')}>
        <div
          className={cn('flex size-14 items-center justify-center rounded-[20px]', t.circle)}
          aria-hidden
        >
          {t.icon}
        </div>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-6 right-6 cursor-pointer text-gray-500 hover:text-gray-800"
        >
          <X className="size-5" aria-hidden />
        </button>
      )}
      <h2 id="modal-title" className="text-20-semibold text-gray-800">
        {title}
      </h2>
      {description && <div className="text-14-regular text-gray-500">{description}</div>}
      {actions && <div className="flex items-center justify-end gap-3">{actions}</div>}
    </div>
  )
}

type ModalProps = ModalPanelProps & {
  open: boolean
  /** Scrim strength: 40% (Design System note) or 30% (Figma log-out overlay). */
  scrim?: 'default' | 'light'
}

/** Dialog over a gray/800 scrim. Escape and the X button call `onClose`. */
export function Modal({ open, onClose, scrim = 'default', ...panel }: ModalProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    rootRef.current?.querySelector<HTMLElement>('button')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      previous?.focus()
    }
  }, [open, onClose])

  if (!open) return null
  return createPortal(
    <div
      ref={rootRef}
      className={cn(
        'fixed inset-0 z-40 flex items-center justify-center',
        scrim === 'light' ? 'bg-gray-800/30' : 'bg-gray-800/40',
      )}
    >
      <ModalPanel onClose={onClose} {...panel} />
    </div>,
    document.body,
  )
}
