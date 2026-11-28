import { Clock, LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { CaseStatus } from '@/types/domain'

const statuses: Record<CaseStatus, { label: string; box: string; dot: string }> = {
  waiting: { label: 'Waiting', box: 'bg-gray-50 text-gray-700', dot: 'bg-gray-700' },
  called: { label: 'Called', box: 'bg-primary-50 text-primary-700', dot: 'bg-primary-700' },
  'being-reviewed': {
    label: 'Being Reviewed',
    box: 'bg-primary-100 text-primary-800',
    dot: 'bg-primary-800',
  },
  completed: { label: 'Completed', box: 'bg-green-50 text-green-700', dot: 'bg-green-700' },
  'missing-information': {
    label: 'Missing Information',
    box: 'bg-warning-100 text-warning-800',
    dot: 'bg-warning-800',
  },
  'imaging-pending': { label: 'Imaging Pending', box: 'bg-gray-50 text-gray-700', dot: '' },
  'ai-processing': { label: 'AI Processing', box: 'bg-primary-50 text-primary-700', dot: '' },
  'ai-completed': { label: 'AI Completed', box: 'bg-green-50 text-green-700', dot: 'bg-green-700' },
  'ai-failed': { label: 'AI Failed', box: 'bg-error-50 text-error-600', dot: 'bg-error-600' },
  overdue: { label: 'Overdue', box: 'bg-error-500 text-error-25', dot: 'bg-error-25' },
}

/** Case, queue and AI-analysis status pill (Figma "Status Badge"). */
export function StatusBadge({ status, className }: { status: CaseStatus; className?: string }) {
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
      {s.label}
    </span>
  )
}
