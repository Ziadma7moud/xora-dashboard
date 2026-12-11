import { StatCard, StatCardSkeleton, type StatTone } from '@/components/ui'
import type { PatientStats } from '@/api'
import { cn } from '@/lib/cn'
import { sinceCairo } from '@/lib/dates'

const cards: {
  key: Exclude<keyof PatientStats, 'todaySince'>
  tone: StatTone
  label: string
  chip: (stats: PatientStats) => string
}[] = [
  { key: 'total', tone: 'neutral', label: 'Total patients', chip: () => 'All registered records' },
  {
    key: 'registeredToday',
    tone: 'neutral',
    label: 'Registered today',
    chip: (s) => sinceCairo(s.todaySince),
  },
  {
    key: 'incomplete',
    tone: 'attention',
    label: 'Incomplete records',
    chip: () => 'Need completion',
  },
]

/**
 * Three KPI cards (Figma 2447:16228). At 1440 each card is 331px with ~45px between them
 * (justify-between in 1084px); the 4.2% gap keeps that ratio from 1280 to 1920.
 * A failed read shows 0, as in "Patient list / load error" (2481:24821).
 */
export function PatientStatCards({
  view,
  className,
}: {
  view: { kind: 'loading' } | { kind: 'ready'; data: PatientStats }
  className?: string
}) {
  return (
    <div className={cn('grid grid-cols-3 gap-x-[4.2%]', className)}>
      {cards.map((card) =>
        view.kind === 'loading' ? (
          <StatCardSkeleton key={card.key} />
        ) : (
          <StatCard
            key={card.key}
            tone={card.tone}
            value={view.data[card.key]}
            label={card.label}
            chip={card.chip(view.data)}
          />
        ),
      )}
      {view.kind === 'loading' && (
        <span role="status" className="sr-only">
          Loading figures…
        </span>
      )}
    </div>
  )
}
