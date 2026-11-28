import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Category block on /dev/components (mirrors the Figma Design System frames). */
export function DevSection({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      className="flex scroll-mt-6 flex-col gap-6 rounded-2xl bg-gray-25 p-8 shadow-cardshadow"
    >
      <h2 className="text-28-bold text-gray-800">{title}</h2>
      {children}
    </section>
  )
}

/** One component with its Figma name and node ID. */
export function DevItem({
  name,
  node,
  children,
  className,
}: {
  name: string
  node: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-16-semibold text-gray-700">
        {name} <span className="text-12-regular text-gray-400">· {node}</span>
      </p>
      <div
        className={cn(
          'flex flex-wrap items-start gap-6 rounded-xl border border-dashed border-primary-100 bg-primary-25 p-6',
          className,
        )}
      >
        {children}
      </div>
    </div>
  )
}
