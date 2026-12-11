import { Link } from 'react-router'
import { StatCard, StatCardSkeleton, type StatTone } from '@/components/ui'
import type { ReceptionStats } from '@/api'
import type { CardView } from '@/features/shared/dashboard/cardView'
import { sinceCairo } from '@/lib/dates'

const cards: {
  key: Exclude<keyof ReceptionStats, 'todaySince'>
  tone: StatTone
  label: string
  chip: (stats: ReceptionStats | null) => string
  to: string
}[] = [
  {
    key: 'registeredToday',
    tone: 'neutral',
    label: 'Registered today',
    chip: (s) => sinceCairo(s?.todaySince),
    to: '/reception/patients',
  },
  {
    key: 'activeVisits',
    tone: 'attention',
    label: 'Active Visits',
    chip: () => 'Currently open visits',
    to: '/reception/visits',
  },
  {
    key: 'criticalCases',
    tone: 'critical',
    label: 'Critical cases',
    chip: () => 'Need a doctor now',
    to: '/reception/queue?filter=critical',
  },
  {
    key: 'completedToday',
    tone: 'success',
    label: 'Completed today',
    chip: () => 'Visits closed',
    to: '/reception/visits',
  },
]

/** Four KPI cards. A failed read shows 0, as in Figma "Dashboard / load error" (2480:23324). */
export function DashboardStats({ view }: { view: CardView<ReceptionStats> }) {
  return (
    <div className="grid grid-cols-2 gap-5 @min-[1060px]:grid-cols-4">
      {cards.map((card) =>
        view.kind === 'loading' ? (
          <StatCardSkeleton key={card.key} />
        ) : (
          <Link
            key={card.key}
            to={card.to}
            className="rounded-2xl focus-visible:outline-3 focus-visible:outline-primary-200"
          >
            <StatCard
              tone={card.tone}
              value={view.kind === 'ready' ? view.data[card.key] : 0}
              label={card.label}
              chip={card.chip(view.kind === 'ready' ? view.data : null)}
            />
          </Link>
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
