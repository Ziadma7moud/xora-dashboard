import { formatDate, formatTime, isoDay } from '@/lib/dates'
import type { Priority } from '@/types/domain'
import type { Stats } from '@/types/models'

export const RANGES = [4, 8, 12]

export const PRIORITIES: { key: Priority; label: string; target: string; fill: string }[] = [
  {
    key: 'critical',
    label: 'Critical',
    target: 'Target: immediate',
    fill: 'var(--color-error-400)',
  },
  { key: 'urgent', label: 'Urgent', target: 'Target: 10–15 min', fill: 'var(--color-warning-300)' },
  { key: 'normal', label: 'Normal', target: 'Target: 30 min', fill: 'var(--color-green-400)' },
]

/** "01–28 Oct 2026" for the last `weeks` weeks, Monday of the first one to today at the latest. */
export function rangeText(weeks: number, now = new Date()): string {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  const from = new Date(monday)
  from.setDate(from.getDate() - 7 * (weeks - 1))
  const start = formatDate(from.toISOString())
  const end = formatDate(now.toISOString())
  const sameMonth = start.slice(3) === end.slice(3)
  return `${sameMonth ? start.slice(0, 2) : start.slice(0, -5)}–${end}`
}

export const visitTotals = (stats: Stats) =>
  stats.visitsPerWeek.reduce(
    (sum, w) => ({
      critical: sum.critical + w.critical,
      urgent: sum.urgent + w.urgent,
      normal: sum.normal + w.normal,
    }),
    { critical: 0, urgent: 0, normal: 0 },
  )

/** Total visits and the mean wait over the priorities that have one. */
export function summary(stats: Stats) {
  const counts = visitTotals(stats)
  const total = counts.critical + counts.urgent + counts.normal
  let minutes = 0
  let waited = 0
  for (const p of PRIORITIES) {
    const wait = stats.averageWaitMinutes[p.key]
    if (wait === undefined) continue
    minutes += counts[p.key] * wait
    waited += counts[p.key]
  }
  return { total, wait: waited ? Math.round(minutes / waited) : null }
}

/** "45 sec" / "2.3 min" / "—" */
export function analysisTime(seconds: number | null): string {
  if (seconds === null) return '—'
  return seconds < 60 ? `${seconds} sec` : `${(seconds / 60).toFixed(1)} min`
}

/** The rows of the CSV file: visits per week, then the other figures. */
export function reportRows(stats: Stats): string[][] {
  return [
    ...stats.visitsPerWeek.map((w) => [
      w.weekStart,
      String(w.critical),
      String(w.urgent),
      String(w.normal),
    ]),
    ['Average wait (min)', ...PRIORITIES.map((p) => String(stats.averageWaitMinutes[p.key] ?? ''))],
    ['Overdue visits', String(stats.overdueVisits)],
    ['Average AI analysis (sec)', String(stats.averageAnalysisSeconds ?? '')],
  ]
}

export const fileStamp = () =>
  `${isoDay()}-${formatTime(new Date().toISOString()).replace(':', '')}`
