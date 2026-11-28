import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type PageTitleProps = {
  title: string
  subtitle?: string
  /** Buttons on the right, e.g. "Mark all as read". */
  actions?: ReactNode
  className?: string
}

/** Page heading block used at the top of every content area (Figma "Page title": 28/bold + 16/regular). */
export function PageTitle({ title, subtitle, actions, className }: PageTitleProps) {
  return (
    <div className={cn('flex items-center justify-between gap-6', className)}>
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-28-bold text-primary-800">{title}</h1>
        {subtitle && <p className="text-16-regular text-gray-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-3">{actions}</div>}
    </div>
  )
}
