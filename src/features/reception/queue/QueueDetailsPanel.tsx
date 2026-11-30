import { useQuery } from '@tanstack/react-query'
import { Circle, CircleCheck, List } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import {
  Alert,
  Button,
  PendingTag,
  PriorityBadge,
  StatusBadge,
  WaitingTimer,
} from '@/components/ui'
import { getVisit, queryKeys, type QueueEntry } from '@/api'
import { formatDayTime } from '@/lib/dates'
import { eventAt, visitBadge } from '@/lib/visit'
import { patientSummary } from './queueText'
import type { PriorityQueueState } from './usePriorityQueue'

/** Right card "Patient details" (Figma 2551:50664 · ready 2554:47302 · awaiting 2554:47736). */
export function QueueDetailsPanel({ queue }: { queue: PriorityQueueState }) {
  const visit = queue.selected
  return (
    <aside
      aria-label="Patient details"
      className="flex w-[300px] shrink-0 flex-col gap-4 self-stretch rounded-xl border border-gray-50 bg-gray-25 px-6 py-4 min-[1440px]:w-[360px]"
    >
      <h2 className="text-16-semibold text-gray-800">Patient details</h2>
      {!visit ? (
        <div className="-mt-1 flex flex-col items-center gap-2 pt-10 text-center">
          <List className="size-8 text-gray-500" aria-hidden />
          <p className="text-14-regular text-gray-500">
            Select a patient to see their stage, priority, waiting time and case status.
          </p>
        </div>
      ) : visit.priority ? (
        <ReadyDetails key={visit.visitId} visit={visit} queue={queue} />
      ) : (
        <AwaitingDetails key={visit.visitId} visit={visit} />
      )}
    </aside>
  )
}

/** Queue items carry no reason for visit, patient id or timeline: read them from the visit. */
function useQueueVisit(visitId: string) {
  return useQuery({
    queryKey: queryKeys.visits.detail(visitId),
    queryFn: () => getVisit(visitId),
  }).data
}

function Heading({ visit, children }: { visit: QueueEntry; children: ReactNode }) {
  return (
    <>
      <p className="text-20-semibold text-gray-800">{visit.patient.name}</p>
      <p className="text-12-regular text-gray-500">{patientSummary(visit)}</p>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </>
  )
}

function ReadyDetails({ visit, queue }: { visit: QueueEntry; queue: PriorityQueueState }) {
  const [alertDismissed, setAlertDismissed] = useState(false)
  const details = useQueueVisit(visit.visitId)
  const timer = queue.timerOf(visit)
  return (
    <>
      <Heading visit={visit}>
        <PriorityBadge level={visit.priority!} size="lg" />
        {timer && <WaitingTimer state={timer.state} label={timer.label} />}
        <StatusBadge status={visitBadge(visit.status)} />
      </Heading>
      <dl className="flex flex-col gap-4">
        <DetailRow label="Stage" value="Ready for the doctor" />
        <DetailRow label="Reason for visit" value={details?.reasonForVisit ?? '…'} />
        <DetailRow label="Arrival" value={formatDayTime(visit.arrivalTime)} />
        <DetailRow label="Visit" value={visit.visitCode} />
      </dl>
      {timer?.state === 'overdue' && !alertDismissed && (
        <Alert type="error" title="Waiting time exceeded" onDismiss={() => setAlertDismissed(true)}>
          This patient needs immediate attention.
        </Alert>
      )}
      <Actions visitId={visit.visitId} patientId={details?.patient.id} />
    </>
  )
}

function AwaitingDetails({ visit }: { visit: QueueEntry }) {
  const [alertDismissed, setAlertDismissed] = useState(false)
  const details = useQueueVisit(visit.visitId)
  const ordered = !!details && !!eventAt(details, 'xray_requested')
  // The first exam is over once an X-ray was ordered.
  const examined = visit.status === 'waiting_xray' || visit.status === 'ai_processing' || ordered
  return (
    <>
      <Heading visit={visit}>
        <PendingTag size="regular" />
        <PendingTag type="timer" />
        <StatusBadge status={visitBadge(visit.status)} />
      </Heading>
      <p className="text-12-semibold text-gray-500">Case progress</p>
      <Step done label="Visit created" />
      <Step
        done={examined}
        label={examined ? 'First doctor exam' : 'First doctor exam — pending'}
      />
      <Step label="Imaging and analysis — pending" />
      <Step label="Ready for the doctor — pending" />
      {!alertDismissed && (
        <Alert type="info" title="No priority yet" onDismiss={() => setAlertDismissed(true)}>
          The system sets priority and the waiting timer when imaging and analysis are complete.
        </Alert>
      )}
      <Actions visitId={visit.visitId} patientId={details?.patient.id} />
    </>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 py-1 text-14-regular">
      <dt className="w-[120px] shrink-0 text-14-medium text-gray-500">{label}</dt>
      <dd className="min-w-0 flex-1 text-gray-800">{value}</dd>
    </div>
  )
}

function Step({ label, done }: { label: string; done?: boolean }) {
  const Icon = done ? CircleCheck : Circle
  return (
    <p className="flex items-center gap-2">
      <Icon className={done ? 'size-4 text-green-600' : 'size-4 text-gray-300'} aria-hidden />
      <span className={done ? 'text-14-medium text-gray-800' : 'text-14-regular text-gray-500'}>
        {label}
      </span>
    </p>
  )
}

function Actions({ visitId, patientId }: { visitId: string; patientId?: string }) {
  const navigate = useNavigate()
  return (
    <div className="flex flex-col gap-4">
      <Button
        variant="neutral"
        className="w-full"
        onClick={() => navigate(`/reception/visits/${visitId}`)}
      >
        View visit details
      </Button>
      <Button
        variant="text"
        className="w-full"
        disabled={!patientId}
        onClick={() => navigate(`/reception/patients/${patientId}`)}
      >
        Open patient record
      </Button>
    </div>
  )
}
