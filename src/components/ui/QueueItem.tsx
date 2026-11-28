import { Scale } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { CaseStatus, Priority, TimerState } from '@/types/domain'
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
  status: CaseStatus
  /** e.g. "Missing: contact number". */
  missingInfo?: string
  /** This entry was moved up by the fairness rule. */
  fairness?: boolean
  onClick?: () => void
  className?: string
}

function containerTone({ status, priority, timer, missingInfo, fairness }: QueueItemProps) {
  if (missingInfo || status === 'missing-information') return 'border-warning-400 bg-warning-25'
  if (status === 'being-reviewed') return 'border-primary-300 bg-primary-50'
  if (status === 'called' || fairness) return 'border-primary-300 bg-primary-25'
  if (timer.state === 'overdue') return 'border-error-400 bg-error-25'
  if (priority === 'critical' && status === 'waiting') return 'border-error-300 bg-gray-25'
  return 'border-gray-50 bg-gray-25'
}

/** Single waiting-queue entry (Figma "Queue Item"). */
export function QueueItem(props: QueueItemProps) {
  const {
    position,
    name,
    subtitle,
    priority,
    timer,
    status,
    missingInfo,
    fairness,
    onClick,
    className,
  } = props
  return (
    <div
      onClick={onClick}
      className={cn(
        'flex items-center gap-4 rounded-[10px] border px-4 py-3',
        onClick && 'cursor-pointer',
        containerTone(props),
        className,
      )}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gray-50 text-14-semibold text-gray-700">
        {position}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-14-semibold text-gray-800">{name}</p>
        {fairness ? (
          <p className="flex items-center gap-1 text-12-medium text-primary-700">
            <Scale className="size-3.5 shrink-0" aria-hidden />
            Fairness rule applied: longest-waiting patient is next
          </p>
        ) : (
          <p
            className={cn(
              'truncate text-12-regular',
              missingInfo ? 'text-warning-800' : 'text-gray-500',
            )}
          >
            {missingInfo ?? subtitle}
          </p>
        )}
      </div>
      <PriorityBadge level={priority} />
      <WaitingTimer state={timer.state} label={timer.label} size="compact" />
      <StatusBadge status={status} />
    </div>
  )
}
