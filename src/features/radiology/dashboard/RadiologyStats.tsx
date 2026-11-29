import { Link } from 'react-router'
import { StatCard, StatCardSkeleton, type StatTone } from '@/components/ui'
import type { RadiologyStats as Stats } from '@/api'
import type { CardView } from '@/features/shared/dashboard/cardView'
import { useNow } from '@/hooks/useNow'
import { radiologyPaths } from '../shared/requestText'

type Card = {
  tone: StatTone
  label: string
  value: (s: Stats) => number
  /** Chip text; the second form is shown when the figure is 0 (Figma "Empty" 4030:9910). */
  chip: (s: Stats, now: number) => string
  empty: string
  to: string
}

const minutesSince = (iso: string, now: number) =>
  Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000))

const cards: Card[] = [
  {
    tone: 'neutral',
    label: 'Pending requests',
    value: (s) => s.pending,
    chip: (s, now) => `Oldest ${s.oldestPendingAt ? minutesSince(s.oldestPendingAt, now) : 0} min`,
    empty: 'No requests yet',
    to: radiologyPaths.requests,
  },
  {
    tone: 'critical',
    label: 'Critical waiting',
    value: (s) => s.criticalWaiting,
    chip: () => 'Upload first',
    empty: 'None waiting',
    to: `${radiologyPaths.requests}?filter=critical`,
  },
  {
    tone: 'attention',
    label: 'AI processing',
    value: (s) => s.aiProcessing,
    // Figma copy; the mock API has no analysis history to average.
    chip: () => 'Avg. 2 min',
    empty: 'Nothing running',
    to: radiologyPaths.history,
  },
  {
    tone: 'success',
    label: 'Completed today',
    value: (s) => s.uploadedToday,
    chip: () => 'Images uploaded',
    empty: 'No uploads yet',
    to: radiologyPaths.history,
  },
]

/** Four KPI cards. A failed read with nothing cached shows 0, like the Receptionist dashboard. */
export function RadiologyStats({ view }: { view: CardView<Stats> }) {
  const now = useNow(30_000)
  return (
    <div className="grid grid-cols-2 gap-5 px-0 py-1 @min-[1060px]:grid-cols-4">
      {cards.map((card) => {
        if (view.kind === 'loading') return <StatCardSkeleton key={card.label} />
        const stats = view.kind === 'ready' ? view.data : null
        const value = stats ? card.value(stats) : 0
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
              chip={stats && value > 0 ? card.chip(stats, now) : card.empty}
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
