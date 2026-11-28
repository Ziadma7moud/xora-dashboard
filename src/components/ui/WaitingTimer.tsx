import { CircleCheck, Clock, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { TimerState } from '@/types/domain'

const states: Record<TimerState, { box: string; Icon: typeof Clock }> = {
  normal: { box: 'bg-primary-50 text-primary-700', Icon: Clock },
  'almost-due': { box: 'bg-warning-100 text-warning-800', Icon: Clock },
  overdue: { box: 'bg-error-400 text-error-25', Icon: TriangleAlert },
  stopped: { box: 'bg-gray-50 text-gray-700', Icon: CircleCheck },
}

type WaitingTimerProps = {
  state: TimerState
  /** Text as drawn in Figma: "12:45 waiting", "02:10 left", "Overdue +04:12", "Seen after 08:30". */
  label: string
  size?: 'default' | 'compact'
  className?: string
}

/** Time in queue (Figma "Waiting Timer"). Use `getTimer()` from `@/lib/timer` to derive state + label. */
export function WaitingTimer({ state, label, size = 'default', className }: WaitingTimerProps) {
  const { box, Icon } = states[state]
  return (
    <span
      role="timer"
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg whitespace-nowrap tabular-nums',
        size === 'compact' ? 'h-7 px-2 text-12-semibold' : 'h-8 px-3 text-14-semibold',
        box,
        className,
      )}
    >
      <Icon className="size-4" aria-hidden />
      {label}
    </span>
  )
}
