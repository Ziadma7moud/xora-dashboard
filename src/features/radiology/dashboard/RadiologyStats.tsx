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
  /** The chip is about more than this figure, so it stays when the figure is 0. */
  always?: boolean
  to: string
}

const minutesSince = (iso: string, now: number) =>
  Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000))

/** "Avg. 40 sec" / "Avg. 2 min" over today's analyses; "—" before the first one. */
function averageText(seconds: number | null) {
  if (seconds === null) return '—'
  return seconds < 60 ? `Avg. ${Math.max(1, seconds)} sec` : `Avg. ${Math.round(seconds / 60)} min`
}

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
    tone: 'neutral',
    label: 'AI failed',
    value: (s) => s.aiFailed,
    chip: () => 'Retry or escalate',
    empty: 'Nothing to retry',
    to: `${radiologyPaths.requests}?filter=ai-failed`,
  },
  {
    tone: 'attention',
    label: 'AI processing',
    value: (s) => s.aiProcessing,
    chip: (s) => averageText(s.averageAnalysisSeconds),
    empty: '—',
    always: true,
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

/**
 * KPI cards. A failed read with nothing cached shows 0, like the Receptionist dashboard. Four in a
 * row need ~1060px of content; narrower screens show two rows.
 */
export function RadiologyStats({ view }: { view: CardView<Stats> }) {
  const now = useNow(30_000)
  return (
    <div className="grid grid-cols-2 gap-4.5 py-1 @min-[1060px]:grid-cols-4">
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
              chip={stats && (value > 0 || card.always) ? card.chip(stats, now) : card.empty}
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
