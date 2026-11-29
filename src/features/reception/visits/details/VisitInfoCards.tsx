import { CircleCheckBig } from 'lucide-react'
import { STATUS_LABEL } from '@/config/statuses'
import type { VisitDetails } from '@/api'
import { formatDayTime, formatTime } from '@/lib/dates'
import { DetailLine, VisitCard } from '../shared/VisitCards'

const PRIORITY_TEXT = { critical: 'Critical', urgent: 'Urgent', normal: 'Normal' } as const

type HistoryEntry = { label: string; at: string; note: string }

/** Newest first, as drawn in 2550:50411 / 2550:50506. */
function statusHistory(visit: VisitDetails): HistoryEntry[] {
  const creator = visit.creator?.name
  const entries: HistoryEntry[] = [
    { label: 'Visit created', at: visit.arrivedAt, note: creator ? `By ${creator}` : '' },
  ]
  if (visit.priority) {
    entries.unshift({ label: 'Waiting', at: visit.arrivedAt, note: 'Added to the queue' })
    entries.unshift({
      label: 'Priority assigned',
      at: visit.priorityAssignedAt ?? visit.arrivedAt,
      note: 'By the system',
    })
  } else if (visit.status !== 'completed') {
    entries.unshift({
      label: 'Awaiting priority',
      at: visit.arrivedAt,
      note: 'Waiting for imaging and analysis',
    })
  }
  return entries
}

/** "Visit information" + "Status history" cards (left column of Visit details). */
export function VisitInfoCards({ visit }: { visit: VisitDetails }) {
  const awaitingImaging = !visit.priority && visit.status === 'imaging-pending'
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4">
      <VisitCard title="Visit information">
        <DetailLine label="Reason for visit">{visit.complaint}</DetailLine>
        <DetailLine label="Arrival time">{formatDayTime(visit.arrivedAt)}</DetailLine>
        <DetailLine label="Created by">
          {visit.creator ? `${visit.creator.name} (${visit.creator.title})` : '—'}
        </DetailLine>
        <DetailLine label="Priority">
          {visit.priority
            ? `${PRIORITY_TEXT[visit.priority]} — assigned by the system`
            : 'Not assigned yet — set by the system'}
        </DetailLine>
        <DetailLine label="Queue status">
          {awaitingImaging ? 'Awaiting imaging and analysis' : STATUS_LABEL[visit.status]}
        </DetailLine>
      </VisitCard>

      <VisitCard title="Status history">
        <ol className="flex flex-col gap-[14px]">
          {statusHistory(visit).map((entry) => (
            <li key={entry.label} className="flex items-center gap-2.5 py-1">
              <CircleCheckBig className="size-4 shrink-0 text-primary-500" aria-hidden />
              <span className="text-14-medium text-gray-800">{entry.label}</span>
              <span className="text-12-regular text-gray-500">
                {formatTime(entry.at)}
                {entry.note && ` · ${entry.note}`}
              </span>
            </li>
          ))}
        </ol>
      </VisitCard>
    </div>
  )
}
