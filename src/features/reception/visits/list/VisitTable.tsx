import {
  Avatar,
  Button,
  PendingTag,
  PriorityBadge,
  SkeletonRow,
  StatusBadge,
  WaitingTimer,
} from '@/components/ui'
import type { VisitListRow } from '@/api'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { isOpenStatus, visitBadge, visitTimer } from '@/lib/visit'
import { shortDate } from '../shared/visitText'

/** Column widths from Figma "Visits card" (2447:19637). */
const COLS = {
  visit: 'w-[150px]',
  priority: 'w-[150px]',
  timer: 'w-[170px]',
  status: 'w-[150px]',
  action: 'w-16',
}

/** primary/25 header: Visit · Patient · Priority · Waiting timer · Status. */
export function VisitTableHeader() {
  return (
    <div
      role="row"
      className="flex items-center gap-3 bg-primary-25 px-5 py-2.5 text-14-semibold text-primary-700"
    >
      <span role="columnheader" className={COLS.visit}>
        Visit
      </span>
      <span role="columnheader" className="min-w-0 flex-1">
        Patient
      </span>
      <span role="columnheader" className={COLS.priority}>
        Priority
      </span>
      <span role="columnheader" className={COLS.timer}>
        Waiting timer
      </span>
      <span role="columnheader" className={COLS.status}>
        Status
      </span>
      <span role="columnheader" className={COLS.action}>
        <span className="sr-only">Actions</span>
      </span>
    </div>
  )
}

/** One visit: ID + arrival, patient, priority (or pending), live waiting timer, status, View. */
export function VisitTableRow({ visit, onView }: { visit: VisitListRow; onView: () => void }) {
  const now = useNow()
  const timer = visitTimer(visit, now)
  // A visit closed without an X-ray never had a priority or a timer.
  const none = isOpenStatus(visit.status) ? null : (
    <span className="text-14-regular text-gray-500">—</span>
  )
  return (
    <div role="row" className="flex items-center gap-3 border-b border-gray-50 px-5 py-2">
      <div role="cell" className={cn('flex flex-col gap-px', COLS.visit)}>
        <span className="text-14-semibold text-gray-800">{visit.visitCode}</span>
        <span className="text-12-regular text-gray-500">{shortDate(visit.arrivalTime)}</span>
      </div>
      <div role="cell" className="flex min-w-0 flex-1 items-center gap-2.5">
        <Avatar name={visit.patient.fullName} />
        <span className="truncate text-14-semibold text-gray-800">{visit.patient.fullName}</span>
      </div>
      <div role="cell" className={COLS.priority}>
        {visit.priority ? (
          <PriorityBadge level={visit.priority} />
        ) : (
          (none ?? <PendingTag className="h-7" />)
        )}
      </div>
      <div role="cell" className={COLS.timer}>
        {timer ? (
          <WaitingTimer state={timer.state} label={timer.label} size="compact" />
        ) : (
          (none ?? <PendingTag type="timer" className="h-7" />)
        )}
      </div>
      <div role="cell" className={COLS.status}>
        <StatusBadge status={visitBadge(visit.status)} className="h-7" />
      </div>
      <div role="cell" className={cn('flex justify-end', COLS.action)}>
        <Button variant="text" className="h-8! px-0!" onClick={onView}>
          View
        </Button>
      </div>
    </div>
  )
}

/** Loading rows under the header (Figma "Emergency visits / Loading" 2548:47298). */
export function VisitTableSkeleton({ rows }: { rows: number }) {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">Loading visits…</span>
      <VisitTableHeader />
      <div className="flex flex-col gap-3">
        {Array.from({ length: rows }, (_, i) => (
          <SkeletonRow key={i} />
        ))}
      </div>
    </div>
  )
}
