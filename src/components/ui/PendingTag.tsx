import { Clock } from 'lucide-react'
import { cn } from '@/lib/cn'

const labels = { priority: 'Priority pending', timer: 'Timer set by system' }

type PendingTagProps = {
  /** Figma Type: Priority (pill) / Timer (8px corners). */
  type?: 'priority' | 'timer'
  /**
   * Figma Size: Compact (24px, 12/medium) or Medium (32px, 12/semibold, 8px corners).
   * `regular` is the 28px tag used on the Priority Queue page (2554:46854): 12/semibold for
   * Priority, 12/medium for Timer.
   */
  size?: 'compact' | 'regular' | 'medium'
  /** 8px corners for the Priority type too, as used in the dashboard and queue rows. */
  square?: boolean
  /** Replaces the text, e.g. "Imaging Pending" drawn with this tag on Visit details (2550:50411). */
  label?: string
  className?: string
}

const sizes = {
  compact: 'h-6 text-12-medium',
  regular: 'h-7',
  medium: 'h-8 text-12-semibold',
}

/** Neutral tag for a visit whose priority is not assigned yet (Figma "Pending Tag"). */
export function PendingTag({
  type = 'priority',
  size = 'compact',
  square,
  label,
  className,
}: PendingTagProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 border border-gray-200 bg-gray-50 px-1 whitespace-nowrap text-gray-700',
        sizes[size],
        size === 'regular' &&
          (type === 'priority' && !label ? 'text-12-semibold' : 'text-12-medium'),
        type === 'timer' || square || size === 'medium' ? 'rounded-lg' : 'rounded-full',
        className,
      )}
    >
      <Clock className="size-4" aria-hidden />
      {label ?? labels[type]}
    </span>
  )
}
