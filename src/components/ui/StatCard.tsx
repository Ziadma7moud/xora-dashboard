import { CircleCheck, Clock, TriangleAlert, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type StatTone = 'neutral' | 'critical' | 'attention' | 'success'

const tones: Record<
  StatTone,
  { border: string; circle: string; value: string; chip: string; icon: ReactNode }
> = {
  neutral: {
    border: 'border-primary-500',
    circle: 'bg-primary-50 text-primary-600',
    value: 'text-gray-700',
    chip: 'bg-primary-25 text-primary-700',
    icon: <Users />,
  },
  critical: {
    border: 'border-error-200',
    circle: 'bg-error-50 text-error-400',
    // Figma "Stat Card v4" Tone=Critical (2231:2392): value and chip text are error/500.
    value: 'text-error-500',
    chip: 'bg-error-50 text-error-500',
    icon: <TriangleAlert />,
  },
  attention: {
    border: 'border-warning-400',
    circle: 'bg-warning-100 text-warning-800',
    value: 'text-gray-700',
    chip: 'bg-warning-100 text-gray-700',
    icon: <Clock />,
  },
  success: {
    border: 'border-green-500',
    circle: 'bg-green-50 text-green-600',
    value: 'text-gray-800',
    chip: 'bg-green-50 text-green-600',
    icon: <CircleCheck />,
  },
}

type StatCardProps = {
  tone?: StatTone
  value?: ReactNode
  label?: string
  /** Short supporting chip under the label. */
  chip?: string
  /** Override the default tone icon (26px). */
  icon?: ReactNode
  loading?: boolean
  className?: string
}

const shell =
  'flex items-center gap-4 rounded-2xl border-l-2 bg-gray-25 px-6 py-4 shadow-cardshadow'

/** Loading placeholder used on the dashboards while figures load (Figma "Stat Card", loading: 3 bars). */
export function StatCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'flex h-[120px] animate-pulse flex-col items-start gap-2.5 rounded-xl border border-gray-100 bg-gray-25 px-6 py-[18px]',
        className,
      )}
    >
      <div className="h-3 w-[110px] rounded bg-gray-50" />
      <div className="h-7 w-[70px] rounded bg-gray-50" />
      <div className="h-2.5 w-[150px] rounded bg-gray-50" />
    </div>
  )
}

/** KPI card: icon, number, label and chip (Figma "Stat Card v4"). */
export function StatCard({
  tone = 'neutral',
  value,
  label,
  chip,
  icon,
  loading,
  className,
}: StatCardProps) {
  if (loading) {
    return (
      <div role="status" className={cn(shell, 'h-[120px] animate-pulse border-gray-50', className)}>
        <span className="sr-only">Loading…</span>
        <div className="size-14 shrink-0 rounded-full bg-gray-50" />
        <div className="flex flex-col gap-0.5">
          <div className="h-[26px] w-[60px] rounded-md bg-gray-50" />
          <div className="h-3 w-[110px] rounded-md bg-gray-50" />
          <div className="h-[18px] w-[140px] rounded-md bg-gray-50" />
        </div>
      </div>
    )
  }
  const t = tones[tone]
  return (
    <div className={cn(shell, t.border, className)}>
      <div
        className={cn(
          'flex size-14 shrink-0 items-center justify-center rounded-full [&_svg]:size-[26px]',
          t.circle,
        )}
      >
        {icon ?? t.icon}
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
        <p className={cn('text-32-bold', t.value)}>{value}</p>
        <p className="text-16-medium text-gray-700">{label}</p>
        {chip && (
          <span
            className={cn('rounded-full px-2 py-0.5 text-12-regular whitespace-nowrap', t.chip)}
          >
            {chip}
          </span>
        )}
      </div>
    </div>
  )
}
