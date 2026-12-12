import { cn } from '@/lib/cn'

/** Loading placeholder for table and list rows (Figma "Skeleton Row"). */
export function SkeletonRow({
  flush,
  className,
}: {
  /** No side padding (inside list cards). */ flush?: boolean
  className?: string
}) {
  return (
    <div
      aria-hidden
      className={cn('flex animate-pulse items-center gap-3 py-3', !flush && 'px-4', className)}
    >
      <div className="size-8 shrink-0 rounded-full bg-gray-50" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="h-2.5 w-full rounded bg-gray-50" />
        <div className="h-2.5 w-full rounded bg-gray-50" />
      </div>
      <div className="h-5 w-16 shrink-0 rounded-[10px] bg-gray-50" />
    </div>
  )
}

/** Accessible loading list: N skeleton rows plus a screen-reader label. */
export function SkeletonList({
  rows = 4,
  label = 'Loading…',
  className,
}: {
  rows?: number
  label?: string
  className?: string
}) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  )
}
