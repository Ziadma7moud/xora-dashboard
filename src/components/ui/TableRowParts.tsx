import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Shared row shell for the v5 table rows (Imaging Request, Case, Staff, Activity, Imaging History). */
export function RowShell({ className, onClick, ...props }: ComponentProps<'div'>) {
  return (
    <div
      role="row"
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 border-b border-gray-50 py-3 pr-4 pl-3 transition-colors',
        onClick && 'cursor-pointer hover:bg-primary-25',
        className,
      )}
      {...props}
    />
  )
}

/** Fixed-width cell; pass a Tailwind width such as `w-[230px]`. `flex-1` for the action cell. */
export function Cell({
  className,
  shrink,
  children,
}: {
  className?: string
  /**
   * Lets the column narrow below its Figma width on screens under 1440 (text truncates).
   * `first`: gives up width four times faster than the other shrinking columns.
   */
  shrink?: boolean | 'first'
  children: ReactNode
}) {
  return (
    <div
      role="cell"
      className={cn(
        'flex min-w-0 items-start overflow-hidden',
        shrink === 'first' ? 'shrink-4' : shrink ? 'shrink' : 'shrink-0',
        className,
      )}
    >
      {children}
    </div>
  )
}

/** Bold primary line over a gray secondary line. */
export function TwoLine({ primary, secondary }: { primary: ReactNode; secondary: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 whitespace-nowrap">
      <p className="truncate text-14-semibold text-gray-800">{primary}</p>
      <p className="truncate text-12-regular text-gray-400">{secondary}</p>
    </div>
  )
}

export function CellText({
  children,
  muted,
  medium,
  title,
}: {
  children: ReactNode
  muted?: boolean
  medium?: boolean
  /** Full text on hover, for a cell that may be cut off. */
  title?: string
}) {
  return (
    <p
      title={title}
      className={cn(
        'truncate whitespace-nowrap',
        medium ? 'text-14-medium text-gray-800' : 'text-14-regular',
        !medium && (muted ? 'text-gray-500' : 'text-gray-700'),
      )}
    >
      {children}
    </p>
  )
}

/** Stops row clicks when an inner action button is pressed. */
export function ActionCell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="cell"
      className={cn('flex min-w-0 flex-1 justify-end', className)}
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  )
}
