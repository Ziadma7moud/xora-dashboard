import { Clock, LoaderCircle } from 'lucide-react'
import { STATUS_LABEL } from '@/config/statuses'
import { cn } from '@/lib/cn'
import type { BadgeStatus } from '@/types/domain'

const statuses: Record<BadgeStatus, { box: string; dot: string }> = {
  waiting: { box: 'bg-gray-50 text-gray-700', dot: 'bg-gray-700' },
  called: { box: 'bg-primary-50 text-primary-700', dot: 'bg-primary-700' },
  'being-reviewed': { box: 'bg-primary-100 text-primary-800', dot: 'bg-primary-800' },
  completed: { box: 'bg-green-50 text-green-700', dot: 'bg-green-700' },
  // Not drawn in Figma: the contract can cancel a visit.
  cancelled: { box: 'bg-gray-50 text-gray-500', dot: 'bg-gray-400' },
  'missing-information': { box: 'bg-warning-100 text-warning-800', dot: 'bg-warning-800' },
  'imaging-pending': { box: 'bg-gray-50 text-gray-700', dot: '' },
  'ai-processing': { box: 'bg-primary-50 text-primary-700', dot: '' },
  'ai-completed': { box: 'bg-green-50 text-green-700', dot: 'bg-green-700' },
  'ai-failed': { box: 'bg-error-50 text-error-600', dot: 'bg-error-600' },
  'reanalysis-required': { box: 'bg-warning-100 text-warning-800', dot: 'bg-warning-800' },
  overdue: { box: 'bg-error-500 text-error-25', dot: 'bg-error-25' },
}

type StatusBadgeProps = {
  status: BadgeStatus
  /** Replaces the text, e.g. "Not uploaded" / "Uploading 62%" on the X-ray Upload view cards. */
  label?: string
  className?: string
}

/** Case, queue and AI-analysis status pill (Figma "Status Badge"). */
export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const s = statuses[status]
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center justify-center gap-1.5 rounded-full px-2.5 text-12-medium whitespace-nowrap',
        s.box,
        className,
      )}
    >
      {status === 'imaging-pending' ? (
        <Clock className="size-3" aria-hidden />
      ) : status === 'ai-processing' ? (
        <LoaderCircle className="size-3 animate-spin" aria-hidden />
      ) : (
        <span className={cn('size-1.5 rounded-full', s.dot)} aria-hidden />
      )}
      {label ?? STATUS_LABEL[status]}
    </span>
  )
}
