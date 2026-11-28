import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Bordered section card on Patient details (Figma "Card": gray/50 border, 24×16 padding, 14px gap). */
export function DetailCard({
  title,
  children,
  className,
}: {
  title?: string
  children?: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col gap-[14px] rounded-xl border border-gray-50 bg-gray-25 px-6 py-4',
        className,
      )}
    >
      {title && <h2 className="text-16-semibold text-gray-800">{title}</h2>}
      {children}
    </section>
  )
}

/** One line of details; each item takes an equal share (Figma "Detail grid"). */
export function DetailRow({ children }: { children: ReactNode }) {
  return <div className="flex items-start gap-4">{children}</div>
}

/** Label over value, 12/medium gray-500 + 14/medium gray-800 (Figma "Detail"). */
export function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-14-medium">
      <p className="text-12-medium text-gray-500">{label}</p>
      <p className="truncate text-gray-800">{value}</p>
    </div>
  )
}

const bar = 'h-3.5 rounded bg-gray-50'

/** Loading card: three gray bars (Figma "Patient details / Loading" 2524:22948). */
export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'flex min-h-[156px] animate-pulse flex-col gap-[18px] rounded-xl border border-gray-50 bg-gray-25 p-6',
        className,
      )}
    >
      <div className={cn(bar, 'w-[328px] max-w-full')} />
      <div className={cn(bar, 'w-[432px] max-w-full')} />
      <div className={cn(bar, 'w-[484px] max-w-full')} />
    </div>
  )
}

/** Loading header: avatar circle + two bars. */
export function HeaderSkeleton() {
  return (
    <div
      aria-hidden
      className="flex animate-pulse items-center gap-4 rounded-xl border border-gray-50 bg-gray-25 px-6 py-4"
    >
      <div className="size-14 shrink-0 rounded-full bg-primary-100" />
      <div className="flex flex-col gap-2">
        <div className={cn(bar, 'w-[219px]')} />
        <div className={cn(bar, 'w-[160px]')} />
      </div>
    </div>
  )
}
