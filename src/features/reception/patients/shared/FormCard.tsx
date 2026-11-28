import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/**
 * Card around a group of patient form fields (Register new patient, Edit patient):
 * gray/50 border, 20×18 padding, 16px gap, 16/semibold title.
 */
export function FormCard({
  title,
  children,
  className,
}: {
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'flex flex-col gap-4 rounded-xl border border-gray-50 bg-gray-25 px-5 py-[18px]',
        className,
      )}
    >
      <h2 className="text-16-semibold text-gray-800">{title}</h2>
      {children}
    </section>
  )
}

/** Bottom bar with the form buttons, right-aligned (Figma "Action bar"). */
export function FormActionBar({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-end gap-3 rounded-xl border border-gray-50 bg-gray-25 px-5 py-3',
        className,
      )}
    >
      {children}
    </div>
  )
}
