import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type PageTitleProps = {
  title: string
  subtitle?: string
  /** Buttons on the right, e.g. "Mark all as read". */
  actions?: ReactNode
  /**
   * Management and form pages (Patient Management, Edit patient): gray/800 title over a
   * 14/regular subtitle instead of the dashboard's 16/regular.
   */
  compact?: boolean
  /** Title colour; defaults to gray/800 when `compact`, primary/800 otherwise. Priority Queue uses gray with a 16px subtitle. */
  titleTone?: 'primary' | 'gray'
  className?: string
}

/** Page heading block used at the top of every content area (Figma "Page title": 28/bold + 16/regular). */
export function PageTitle({
  title,
  subtitle,
  actions,
  compact,
  titleTone = compact ? 'gray' : 'primary',
  className,
}: PageTitleProps) {
  return (
    <div className={cn('flex items-center justify-between gap-6', className)}>
      <div className="flex min-w-0 flex-col gap-1">
        <h1
          className={cn(
            'text-28-bold',
            titleTone === 'gray' ? 'text-gray-800' : 'text-primary-800',
          )}
        >
          {title}
        </h1>
        {subtitle && (
          <p className={cn(compact ? 'text-14-regular' : 'text-16-regular', 'text-gray-500')}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-3">{actions}</div>}
    </div>
  )
}
