import { CircleAlert, Inbox, Search } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type EmptyStateProps = {
  /** Figma Type: Empty list / No results / Error. */
  type?: 'empty' | 'no-results' | 'error'
  title: string
  description?: string
  /** Next step for the user, usually a Button. */
  action?: ReactNode
  className?: string
}

const circle = {
  empty: { box: 'size-14 rounded-[25px] bg-primary-50 text-primary-600', Icon: Inbox },
  'no-results': { box: 'size-12 rounded-full bg-primary-50 text-primary-600', Icon: Search },
  error: { box: 'size-14 rounded-[25px] bg-error-50 text-error-500', Icon: CircleAlert },
}

/** Empty lists, no search results and load errors (Figma "Empty State"). Always give a next step. */
export function EmptyState({
  type = 'empty',
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const { box, Icon } = circle[type]
  return (
    <div
      className={cn(
        'flex w-[360px] max-w-full flex-col items-center gap-3 p-6 text-center',
        className,
      )}
    >
      <div className={cn('flex items-center justify-center', box)} aria-hidden>
        <Icon className="size-8" />
      </div>
      <p className="text-20-semibold text-gray-800">{title}</p>
      {description && <p className="text-16-regular text-gray-500">{description}</p>}
      {action}
    </div>
  )
}
