import { cn } from '@/lib/cn'
import type { AccountStatus } from '@/types/domain'

const statuses: Record<AccountStatus, { label: string; box: string; dot: string }> = {
  active: { label: 'Active', box: 'bg-green-50 text-green-600', dot: 'bg-green-500' },
  inactive: { label: 'Inactive', box: 'bg-gray-50 text-gray-500', dot: 'bg-gray-400' },
  'pending-invite': {
    label: 'Pending invite',
    box: 'bg-warning-50 text-warning-600',
    dot: 'bg-warning-400',
  },
  locked: { label: 'Locked', box: 'bg-error-25 text-error-500', dot: 'bg-error-400' },
}

type AccountStatusBadgeProps = {
  status: AccountStatus
  /** Override the text, e.g. "Success" / "Failed" when used as the System Activity result chip. */
  label?: string
  className?: string
}

/** Staff account status (Figma "Account Status Badge"). */
export function AccountStatusBadge({ status, label, className }: AccountStatusBadgeProps) {
  const s = statuses[status]
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-12-medium whitespace-nowrap',
        s.box,
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', s.dot)} aria-hidden />
      {label ?? s.label}
    </span>
  )
}
