import { InfoField, PriorityBadge } from '@/components/ui'
import { MAX_WAIT_MINUTES } from '@/config/queue'
import { cn } from '@/lib/cn'
import { formatTime } from '@/lib/dates'
import { eventAt } from '@/lib/visit'
import type { Priority } from '@/types/domain'
import type { CaseBundle, Visit } from '@/types/models'
import { CaseCard, FieldGrid } from '../shared/CaseCard'
import { StepList, type CaseStep } from '../shared/StepList'

const CURRENT: Record<Priority, string> = {
  critical: 'Critical — immediate',
  urgent: 'Urgent — within 15 min',
  normal: 'Normal — within 30 min',
}

const LEGEND: { level: Priority; text: string; current: string }[] = [
  {
    level: 'critical',
    text: 'Red · Immediate attention',
    current: 'border-error-200 bg-error-25',
  },
  {
    level: 'urgent',
    text: 'Yellow · Seen within about 10–15 min',
    current: 'border-warning-200 bg-warning-25',
  },
  {
    level: 'normal',
    text: 'Green · Seen within about 30 min',
    current: 'border-green-200 bg-green-25',
  },
]

/** "Priority & waiting time" (Figma 4040:17453). Before the AI result there is no priority. */
export function PriorityCard({ visit, now }: { visit: Visit; now: number }) {
  const { priority, prioritySetAt } = visit
  const waited = Math.max(0, Math.floor((now - Date.parse(visit.arrivalTime)) / 60_000))
  let allowed = ''
  if (priority) {
    const minutes = MAX_WAIT_MINUTES[priority]
    allowed = ` (allowed: ${minutes ? `${minutes} min` : 'immediate'})`
  }
  let basis = 'Awaiting the AI result'
  if (priority) basis = visit.aiUnavailable ? 'Default priority · AI unavailable' : 'AI result'
  return (
    <CaseCard title="Priority & waiting time">
      <FieldGrid>
        <InfoField
          label="Current priority"
          value={priority ? CURRENT[priority] : 'Priority pending'}
        />
        <InfoField label="Waiting time" value={`${waited} min${allowed}`} />
        <InfoField
          label="Priority set"
          value={prioritySetAt ? `By the system at ${formatTime(prioritySetAt)}` : '—'}
        />
        <InfoField label="Based on" value={basis} />
      </FieldGrid>
      <ul className="flex w-[381px] max-w-full flex-col gap-2.5">
        {LEGEND.map(({ level, text, current }) => (
          <li
            key={level}
            aria-current={level === priority || undefined}
            className={cn(
              'flex h-[46px] items-center gap-3 rounded-lg border px-3',
              level === priority ? current : 'border-gray-50',
            )}
          >
            <span className="w-[100px] shrink-0">
              <PriorityBadge level={level} />
            </span>
            <span className="truncate text-14-regular text-gray-700">{text}</span>
          </li>
        ))}
      </ul>
    </CaseCard>
  )
}

/** The stages of the visit: done ones with their time, then the one it waits for. */
function caseSteps({ visit, imagingRequests }: CaseBundle): CaseStep[] {
  const at = (iso: string | null) => (iso ? formatTime(iso) : null)
  const closed = at(visit.completedAt)
  const ordered = imagingRequests.at(-1)
  const reviewed = eventAt(visit, 'review_started')
  const afterAi = reviewed && (!visit.prioritySetAt || reviewed >= visit.prioritySetAt)
  const documents = eventAt(visit, 'report_saved') ?? null
  const stages: [label: string, time: string | null][] = [
    ['Registered by reception', at(visit.arrivalTime)],
    ['Emergency visit created', at(eventAt(visit, 'visit_created') ?? visit.arrivalTime)],
  ]
  // A case without an X-ray goes straight from the first exam to the diagnosis.
  if (ordered) {
    stages.push(
      [`X-ray requested by ${ordered.requestedBy}`, at(ordered.requestedAt)],
      [
        'X-ray uploaded by radiology',
        // An older upload does not count while a new image is on its way.
        visit.status === 'waiting_xray' ? null : at(eventAt(visit, 'xray_uploaded')),
      ],
      visit.aiUnavailable
        ? ['AI analysis unavailable', at(eventAt(visit, 'ai_failed'))]
        : ['AI analysis completed', visit.priority ? at(eventAt(visit, 'ai_completed')) : null],
    )
  }
  stages.push(
    [
      afterAi ? 'Doctor review started' : 'Waiting for doctor review',
      afterAi ? at(reviewed) : closed,
    ],
    ['Diagnosis and report', at(documents) ?? closed],
    ['Case completed', closed],
  )
  const current = visit.status === 'cancelled' ? -1 : stages.findIndex(([, time]) => !time)
  return stages.map(([label, time], i) => {
    if (time) return { label, state: 'done', note: time }
    return i === current
      ? { label, state: 'current', note: 'now' }
      : { label, state: 'todo', note: '—' }
  })
}

/** "Case status" timeline (Figma 4040:17455). */
export function CaseStatusCard({ bundle }: { bundle: CaseBundle }) {
  return (
    <CaseCard title="Case status" tight>
      <StepList checks steps={caseSteps(bundle)} />
    </CaseCard>
  )
}
