import { cn } from '@/lib/cn'
import { initialsOf } from '@/lib/initials'

const sizes = {
  sm: 'size-8 text-12-semibold',
  md: 'size-9 text-12-semibold',
  lg: 'size-10 text-14-semibold',
  /** Patient summary cards on Create ER visit / Visit details (44px, 14/semibold). */
  card: 'size-11 text-14-semibold',
  /** Patient details header (56px, 20/semibold). */
  hero: 'size-14 text-20-semibold',
  /** My Profile header (64px, 24/semibold primary/700). */
  xl: 'size-16 text-24-semibold',
}

/** Initials avatar on primary/100 (used in the user trigger, account menu and patient rows). */
export function Avatar({
  name,
  size = 'sm',
  disabled,
  className,
}: {
  name: string
  size?: keyof typeof sizes
  disabled?: boolean
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full',
        disabled
          ? 'bg-gray-50 text-gray-300'
          : cn('bg-primary-100', size === 'xl' ? 'text-primary-700' : 'text-primary-800'),
        sizes[size],
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  )
}
