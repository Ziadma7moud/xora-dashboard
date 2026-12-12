import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Section card of the case pages: gray/100 border, 24px padding, 18/semibold title. */
export function CaseCard({
  title,
  action,
  tight,
  flush,
  children,
  className,
}: {
  title?: string
  /** Control on the right of the title. */
  action?: ReactNode
  /** 12px between title and content instead of 16px (step lists and forms). */
  tight?: boolean
  /** No space under the title (the table of Previous emergency visits, 4041:18697). */
  flush?: boolean
  children?: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col rounded-xl border border-gray-100 bg-gray-25 p-6',
        flush ? '' : tight ? 'gap-3' : 'gap-4',
        className,
      )}
    >
      {title && (
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-18-semibold text-gray-800">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

/** Info Fields two by two, 24px apart and 20px between rows (Figma "Field grid"). */
export function FieldGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-x-6 gap-y-5 *:min-w-0">{children}</div>
}

/** Light blue note at the bottom of a card (Figma "Note": 12/regular primary/600). */
export function CaseNote({ children }: { children: ReactNode }) {
  return <p className="rounded-lg bg-primary-25 p-3 text-12-regular text-primary-600">{children}</p>
}

/** Bottom bar of the case forms: a status line on the left, buttons on the right. */
export function CaseFooter({
  message,
  error,
  children,
}: {
  message: string
  error?: boolean
  children: ReactNode
}) {
  return (
    <section className="flex items-center justify-between gap-4 rounded-xl border border-gray-100 bg-gray-25 px-6 py-4">
      <p
        role={error ? 'alert' : 'status'}
        className={cn('text-14-regular', error ? 'text-error-500' : 'text-gray-500')}
      >
        {message}
      </p>
      <div className="flex shrink-0 gap-3">{children}</div>
    </section>
  )
}
