import { useNavigate } from 'react-router'
import { Button, EmptyState, PendingTag, PriorityBadge, StatusBadge } from '@/components/ui'
import { daysAgo, formatDate, formatDayTime } from '@/lib/dates'
import { visitBadge } from '@/lib/visit'
import type { VisitSummary } from '@/types/models'

const COLS = { visit: 'w-[200px]', priority: 'w-[130px]', status: 'w-[170px]', action: 'w-[90px]' }

/** "Today, 10:05" for today, otherwise "02 Oct 2026". */
const visitDate = (iso: string) => (daysAgo(iso) === 0 ? formatDayTime(iso) : formatDate(iso))

/** Visit history tab: empty (2525:23656) or the visits table (2533:26662). */
export function VisitHistoryTab({ visits }: { visits: VisitSummary[] }) {
  const navigate = useNavigate()

  if (visits.length === 0) {
    return (
      <section className="flex flex-col items-center rounded-xl border border-gray-50 bg-gray-25 px-5 py-[18px]">
        <EmptyState
          title="No previous visits"
          description="Emergency visits for this patient will be listed here."
        />
      </section>
    )
  }

  return (
    <section
      role="table"
      aria-label="Visit history"
      className="flex flex-col gap-[14px] overflow-hidden rounded-xl border border-gray-50 bg-gray-25"
    >
      <div
        role="row"
        className="flex items-center gap-3 bg-gray-50 px-6 py-4 text-12-semibold text-gray-700"
      >
        <span role="columnheader" className={COLS.visit}>
          Visit
        </span>
        <span role="columnheader" className="min-w-0 flex-1">
          Reason for visit
        </span>
        <span role="columnheader" className={COLS.priority}>
          Priority
        </span>
        <span role="columnheader" className={COLS.status}>
          Status
        </span>
        <span role="columnheader" className={COLS.action}>
          <span className="sr-only">Actions</span>
        </span>
      </div>
      {visits.map((visit) => (
        <div
          key={visit.id}
          role="row"
          className="flex items-center gap-3 border-b border-gray-50 px-6 py-4 last:border-b-0"
        >
          <div role="cell" className={`flex flex-col ${COLS.visit}`}>
            <span className="text-14-semibold text-gray-800">{visit.visitCode}</span>
            <span className="text-12-regular text-gray-500">{visitDate(visit.arrivalTime)}</span>
          </div>
          <span role="cell" className="min-w-0 flex-1 truncate text-14-regular text-gray-700">
            {visit.reasonForVisit}
          </span>
          <div role="cell" className={COLS.priority}>
            {visit.priority ? (
              <PriorityBadge level={visit.priority} />
            ) : visit.status === 'completed' || visit.status === 'cancelled' ? (
              // Closed without an X-ray: it never had a priority.
              <span className="text-14-regular text-gray-500">—</span>
            ) : (
              <PendingTag />
            )}
          </div>
          <div role="cell" className={COLS.status}>
            <StatusBadge status={visitBadge(visit.status)} />
          </div>
          <div role="cell" className={`flex justify-end ${COLS.action}`}>
            <Button
              variant="text"
              className="h-8!"
              onClick={() => navigate(`/reception/visits/${visit.id}`)}
            >
              View
            </Button>
          </div>
        </div>
      ))}
    </section>
  )
}
