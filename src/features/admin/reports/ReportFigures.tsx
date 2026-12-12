import { SkeletonRow, StatCard, StatCardSkeleton } from '@/components/ui'
import { MAX_WAIT_MINUTES } from '@/config/queue'
import { cn } from '@/lib/cn'
import type { Stats } from '@/types/models'
import { analysisTime, PRIORITIES, summary } from './reportText'

/** The wait the department aims for overall (Figma chip "Over 15 min target"). */
const WAIT_TARGET = 15

/** The four figures. */
export function ReportCards({ stats, weeks }: { stats: Stats; weeks: number }) {
  const { total, wait } = summary(stats)
  const overdue = total ? ((stats.overdueVisits / total) * 100).toFixed(1) : '0.0'
  const { averageAnalysisSeconds: seconds, analysisCompletedPercent: completed } = stats
  return (
    <div className="grid grid-cols-2 gap-3 min-[1440px]:grid-cols-4">
      <StatCard
        value={total.toLocaleString('en-US')}
        label="Patients seen"
        chip={`Last ${weeks} weeks`}
      />
      <StatCard
        tone="attention"
        value={wait === null ? '—' : `${wait} min`}
        label="Avg. wait"
        chip={
          wait === null
            ? 'No waits recorded'
            : `${wait > WAIT_TARGET ? 'Over' : 'Within'} ${WAIT_TARGET} min target`
        }
      />
      <StatCard
        tone="critical"
        value={`${overdue}%`}
        label="Overdue visits"
        chip={`${stats.overdueVisits.toLocaleString('en-US')} of ${total.toLocaleString('en-US')}`}
      />
      <StatCard
        tone="success"
        value={analysisTime(seconds)}
        label="Avg. AI analysis"
        chip={completed === null ? 'No analyses yet' : `${completed}% completed`}
      />
    </div>
  )
}

/** "Average wait by priority": red when over the target, green when within. */
export function WaitCard({ stats }: { stats: Stats }) {
  return (
    <section className="flex flex-col gap-2.5 rounded-xl border border-gray-100 bg-gray-25 p-6">
      <h2 className="text-18-semibold text-gray-800">Average wait by priority</h2>
      {PRIORITIES.map((p) => {
        const minutes = stats.averageWaitMinutes[p.key]
        return (
          <div
            key={p.key}
            className="flex items-center justify-between gap-4 rounded-lg border border-gray-50 px-4 py-3"
          >
            <div>
              <p className="text-14-semibold text-gray-800">{p.label}</p>
              <p className="text-12-regular text-gray-500">{p.target}</p>
            </div>
            <p
              className={cn(
                'text-18-semibold',
                minutes === undefined
                  ? 'text-gray-500'
                  : minutes > MAX_WAIT_MINUTES[p.key]
                    ? 'text-error-500'
                    : 'text-green-600',
              )}
            >
              {minutes === undefined ? '—' : `${minutes} min`}
            </p>
          </div>
        )
      })}
    </section>
  )
}

/** Placeholders while the report loads (Figma 4238:41649). */
export function ReportSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">Loading the report…</span>
      <div className="grid grid-cols-2 gap-3 min-[1440px]:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,660fr)_minmax(0,408fr)] items-start gap-4">
        {[0, 1].map((card) => (
          <div key={card} className="rounded-xl border border-gray-100 bg-gray-25 p-6">
            <SkeletonRow flush />
            <SkeletonRow flush />
            <SkeletonRow flush />
          </div>
        ))}
      </div>
    </div>
  )
}
