import { Check } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

type FilterChipProps = ComponentProps<'button'> & { selected?: boolean }

/** Single-select filter chip (Figma "Filter Chip"). Selected adds a check mark, not colour alone. */
export function FilterChip({ selected = false, className, children, ...props }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl border px-3 text-16-medium whitespace-nowrap transition-colors',
        'focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary-200',
        selected
          ? 'border-primary-500 bg-primary-500 text-primary-25'
          : 'border-gray-100 bg-gray-25 text-gray-700 hover:bg-gray-50',
        className,
      )}
      {...props}
    >
      {selected && <Check className="size-4" aria-hidden />}
      {children}
    </button>
  )
}
