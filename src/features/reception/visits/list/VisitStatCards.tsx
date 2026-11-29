import { StatCard, StatCardSkeleton, type StatTone } from '@/components/ui'
import type { VisitStats } from '@/api'
import { cn } from '@/lib/cn'
import type { VisitStatsView } from './useVisitList'

const cards: { key: keyof VisitStats; tone: StatTone; label: string; chip: string }[] = [
  { key: 'active', tone: 'neutral', label: 'Active visits', chip: 'In the priority queue' },
  {
    key: 'awaiting',
    tone: 'attention',
    label: 'Awaiting priority',
    chip: 'Imaging and analysis pending',
  },
  { key: 'completedToday', tone: 'success', label: 'Completed today', chip: 'Visits closed' },
]

/**
 * Three KPI cards (Figma 2447:18832): 331px each with ~45px between them at 1440, kept as a
 * 4.2% gap from 1280 to 1920 like the Patient list. A failed read (`null`) shows 0.
 */
export function VisitStatCards({
  view,
  className,
}: {
  view: VisitStatsView | null
  className?: string
}) {
  return (
    <div className={cn('grid grid-cols-3 gap-x-[4.2%]', className)}>
      {cards.map((card) =>
        view?.kind === 'loading' ? (
          <StatCardSkeleton key={card.key} />
        ) : (
          <StatCard
            key={card.key}
            tone={card.tone}
            value={view ? view.data[card.key] : 0}
            label={card.label}
            chip={card.chip}
          />
        ),
      )}
      {view?.kind === 'loading' && (
        <span role="status" className="sr-only">
          Loading figures…
        </span>
      )}
    </div>
  )
}
