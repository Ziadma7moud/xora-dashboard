import { Scale } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { BadgeStatus, Priority, TimerState } from '@/types/domain'
import { AiUnavailableTag } from './AiUnavailableTag'
import { PriorityBadge } from './PriorityBadge'
import { StatusBadge } from './StatusBadge'
import { WaitingTimer } from './WaitingTimer'

type QueueItemProps = {
  position: number
  name: string
  /** e.g. "ER-2026-00425 · 27 years"; replaced by `missingInfo` when set. */
  subtitle: string
  priority: Priority
  timer: { state: TimerState; label: string }
  status: BadgeStatus
  /** e.g. "Missing: contact number". */
  missingInfo?: string
  /** This entry was moved up by the fairness rule. */
  fairness?: boolean
  /** The AI failed: the priority is the default one. */
  aiUnavailable?: boolean
  /**
   * Gray/25 fill whatever the state, keeping only the coloured border — how the Priority Queue
   * page draws its items (Figma 2554:46854). The component variants use tinted fills.
   */
  plain?: boolean
  /** Selected in a list with a details panel: 2px primary/500 border (Figma 2554:47241). */
  selected?: boolean
  onClick?: () => void
  className?: string
}

function border({ status, priority, timer, missingInfo, fairness }: QueueItemProps) {
  if (missingInfo || status === 'missing-information') return 'border-warning-400 bg-warning-25'
  if (status === 'being-reviewed') return 'border-primary-300 bg-primary-50'
  if (status === 'called' || fairness) return 'border-primary-300 bg-primary-25'
  if (timer.state === 'overdue') return 'border-error-400 bg-error-25'
  if (priority === 'critical' && status === 'waiting') return 'border-error-300 bg-gray-25'
  return 'border-gray-50 bg-gray-25'
}

function containerTone(props: QueueItemProps) {
  if (props.selected) return 'border-2 border-primary-500 bg-gray-25 px-[15px] py-[11px]'
  const [borderColor, fill] = border(props).split(' ')
  return cn('border', borderColor, props.plain ? 'bg-gray-25' : fill)
}

/** Single waiting-queue entry (Figma "Queue Item"). Renders as a button when `onClick` is set. */
export function QueueItem(props: QueueItemProps) {
  const { position, name, subtitle, priority, timer, status, missingInfo, fairness, selected } =
    props
  const { onClick, className } = props
  const Root = onClick ? 'button' : 'div'
  return (
    <Root
      {...(onClick && { type: 'button' as const, onClick, 'aria-pressed': !!selected })}
      className={cn(
        // Narrow lists: the badges wrap under the name instead of squeezing it.
        'flex w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-[10px] px-4 py-3 text-left',
        onClick &&
          'cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-primary-200',
        containerTone(props),
        className,
      )}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gray-50 text-14-semibold text-gray-700">
        {position}
      </span>
      <span className="flex min-w-[140px] flex-1 flex-col gap-0.5">
        <span className="truncate text-14-semibold text-gray-800">{name}</span>
        {fairness ? (
          <span className="flex min-w-0 items-center gap-1 text-12-medium text-primary-700">
            <Scale className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">Fairness rule applied: longest-waiting patient is next</span>
          </span>
        ) : (
          <span
            className={cn(
              'truncate text-12-regular',
              missingInfo ? 'text-warning-800' : 'text-gray-500',
            )}
          >
            {missingInfo ?? subtitle}
          </span>
        )}
      </span>
      <span
        className={cn(
          'ml-auto flex shrink-0 items-center',
          // One badge more: closer together, so the name keeps its space.
          props.aiUnavailable ? 'gap-2' : 'gap-4',
        )}
      >
        {props.aiUnavailable && <AiUnavailableTag />}
        <PriorityBadge level={priority} />
        <WaitingTimer state={timer.state} label={timer.label} size="compact" />
        <StatusBadge status={status} />
      </span>
    </Root>
  )
}
