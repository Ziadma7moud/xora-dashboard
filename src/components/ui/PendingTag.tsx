import { Clock } from 'lucide-react'
import { cn } from '@/lib/cn'

const labels = { priority: 'Priority pending', timer: 'Timer set by system' }

type PendingTagProps = {
  /** Figma Type: Priority (pill) / Timer (8px corners). */
  type?: 'priority' | 'timer'
  /** 8px corners for the Priority type too, as used in the dashboard queue rows. */
  square?: boolean
  className?: string
}

/** Neutral tag for a visit whose priority is not assigned yet (Figma "Pending Tag", Compact). */
export function PendingTag({ type = 'priority', square, className }: PendingTagProps) {
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center gap-1.5 border border-gray-200 bg-gray-50 px-1 text-12-medium whitespace-nowrap text-gray-700',
        type === 'timer' || square ? 'rounded-lg' : 'rounded-full',
        className,
      )}
    >
      <Clock className="size-4" aria-hidden />
      {labels[type]}
    </span>
  )
}
