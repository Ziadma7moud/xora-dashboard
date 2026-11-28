import { CircleCheck, Clock, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { Priority } from '@/types/domain'

const levels: Record<Priority, { label: string; box: string; Icon: typeof Clock }> = {
  critical: { label: 'Critical', box: 'bg-error-400 text-error-25', Icon: TriangleAlert },
  urgent: {
    label: 'Urgent',
    box: 'border border-warning-400 bg-warning-100 text-warning-800',
    Icon: Clock,
  },
  normal: {
    label: 'Normal',
    box: 'border border-green-300 bg-green-50 text-green-700',
    Icon: CircleCheck,
  },
}

type PriorityBadgeProps = { level: Priority; size?: 'md' | 'lg'; className?: string }

/** Queue priority with icon + text, not colour alone (Figma "Priority Badge"). */
export function PriorityBadge({ level, size = 'md', className }: PriorityBadgeProps) {
  const { label, box, Icon } = levels[level]
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-lg whitespace-nowrap',
        size === 'lg' ? 'h-9 gap-2 px-3.5 text-14-semibold' : 'h-7 gap-1.5 px-2.5 text-12-semibold',
        box,
        className,
      )}
    >
      <Icon className="size-4" aria-hidden />
      {label}
    </span>
  )
}
