import { Link } from 'react-router'
import type { DoctorStats } from '@/api'
import { StatCard, StatCardSkeleton, type StatTone } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { CardView } from '@/features/shared/dashboard/cardView'
import { doctorPaths } from '../shared/caseText'

type Card = {
  tone: StatTone
  label: string
  value: (s: DoctorStats) => number
  /** Chip text; `empty` is shown when the figure is 0 (Figma "Empty" 4040:16260). */
  chip: (s: DoctorStats) => string
  empty: string
  to: string
}

const cards: Card[] = [
  {
    tone: 'neutral',
    label: 'Assigned to me',
    value: (s) => s.assigned,
    chip: (s) => `${s.newToday} new since 00:00`,
    empty: 'No cases assigned',
    to: doctorPaths.cases,
  },
  {
    tone: 'critical',
    label: 'Critical cases',
    value: (s) => s.critical,
    chip: () => 'Need review now',
    empty: 'None waiting',
    to: `${doctorPaths.queue}?filter=critical`,
  },
  {
    tone: 'attention',
    label: 'Results ready',
    value: (s) => s.ready,
    chip: () => 'AI + X-ray complete',
    empty: 'Nothing to review',
    to: `${doctorPaths.cases}?filter=ready`,
  },
  {
    tone: 'success',
    label: 'Completed today',
    value: (s) => s.completedToday,
    chip: () => 'Cases closed',
    empty: 'No cases yet',
    to: doctorPaths.cases,
  },
]

/** KPI cards. `cached` ("10:42") replaces every chip while the figures cannot be updated. */
export function DoctorStatCards({
  view,
  cached,
}: {
  view: CardView<DoctorStats>
  cached: string | null
}) {
  return (
    <div
      className={cn(
        'grid grid-cols-2 gap-5 @min-[1060px]:grid-cols-4',
        view.kind !== 'loading' && 'py-1',
      )}
    >
      {cards.map((card) => {
        if (view.kind === 'loading') return <StatCardSkeleton key={card.label} />
        const stats = view.kind === 'ready' ? view.data : null
        const value = stats ? card.value(stats) : 0
        const chip = stats && value > 0 ? card.chip(stats) : card.empty
        return (
          <Link
            key={card.label}
            to={card.to}
            className="rounded-2xl focus-visible:outline-3 focus-visible:outline-primary-200"
          >
            <StatCard
              tone={card.tone}
              value={value}
              label={card.label}
              chip={cached ? `Cached · ${cached}` : chip}
            />
          </Link>
        )
      })}
      {view.kind === 'loading' && (
        <span role="status" className="sr-only">
          Loading figures…
        </span>
      )}
    </div>
  )
}
