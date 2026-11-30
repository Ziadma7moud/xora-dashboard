import { CircleCheckBig } from 'lucide-react'
import { STATUS_LABEL } from '@/config/statuses'
import { formatDayTime, formatTime } from '@/lib/dates'
import { visitBadge } from '@/lib/visit'
import type { Visit } from '@/types/models'
import { DetailLine, VisitCard } from '../shared/VisitCards'

const PRIORITY_TEXT = { critical: 'Critical', urgent: 'Urgent', normal: 'Normal' } as const

type HistoryEntry = { label: string; at: string; note: string }

/** The visit timeline, newest first, as drawn in 2550:50411 / 2550:50506. */
function statusHistory(visit: Visit): HistoryEntry[] {
  const entries: HistoryEntry[] = visit.timeline.map((e) => ({
    label: e.label,
    at: e.at,
    note: e.by ? `By ${e.by}` : '',
  }))
  if (visit.status === 'registered') {
    entries.push({ label: 'Waiting', at: visit.arrivalTime, note: 'Added to the doctor queue' })
  }
  return entries.reverse()
}

/** "Queue status" while the visit has no priority; later stages use the status text. */
const STAGE: Partial<Record<Visit['status'], string>> = {
  registered: 'Waiting for the first doctor exam',
  waiting_xray: 'Awaiting imaging and analysis',
}

/** "Visit information" + "Status history" cards (left column of Visit details). */
export function VisitInfoCards({ visit }: { visit: Visit }) {
  const closed = visit.status === 'completed' || visit.status === 'cancelled'
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4">
      <VisitCard title="Visit information">
        <DetailLine label="Reason for visit">{visit.reasonForVisit}</DetailLine>
        <DetailLine label="Arrival time">{formatDayTime(visit.arrivalTime)}</DetailLine>
        <DetailLine label="Created by">
          {visit.createdBy ? `${visit.createdBy} (Receptionist)` : '—'}
        </DetailLine>
        <DetailLine label="Priority">
          {visit.priority
            ? `${PRIORITY_TEXT[visit.priority]} — assigned by the system`
            : closed
              ? 'Not assigned'
              : 'Not assigned yet — set by the system'}
        </DetailLine>
        <DetailLine label="Queue status">
          {STAGE[visit.status] ?? STATUS_LABEL[visitBadge(visit.status)]}
        </DetailLine>
      </VisitCard>

      <VisitCard title="Status history">
        <ol className="flex flex-col gap-[14px]">
          {statusHistory(visit).map((entry) => (
            <li key={`${entry.label}-${entry.at}`} className="flex items-center gap-2.5 py-1">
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
