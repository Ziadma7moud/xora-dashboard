import { useState } from 'react'
import { useNavigate } from 'react-router'
import {
  Alert,
  Avatar,
  Button,
  PendingTag,
  PriorityBadge,
  RecordChip,
  StatusBadge,
  WaitingTimer,
} from '@/components/ui'
import { MAX_WAIT_SECONDS } from '@/config/queue'
import { useNow } from '@/hooks/useNow'
import { ageOf, missingSentence } from '@/lib/patientRecord'
import { getTimer } from '@/lib/timer'
import type { Patient, Visit } from '@/types/models'

type PatientHeaderCardProps = {
  patient: Patient
  /** Open visit that blocks a new one (2533:26662); `undefined` while the record is loading. */
  activeVisit?: Visit | null
  onEdit: () => void
  onCreateVisit: () => void
}

/** Patient identity + actions (Figma "Patient details" header card, 2524:22735). */
export function PatientHeaderCard({
  patient,
  activeVisit,
  onEdit,
  onCreateVisit,
}: PatientHeaderCardProps) {
  const incomplete = patient.missing.length > 0
  const [dismissedMissing, setDismissedMissing] = useState(false)
  const canCreate = activeVisit === null && !incomplete

  return (
    <section className="flex flex-col gap-[14px] rounded-xl border border-gray-50 bg-gray-25 px-6 py-4">
      <div className="flex items-center gap-4">
        <Avatar name={patient.name} size="hero" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="truncate text-24-semibold text-gray-800">{patient.name}</h1>
          <div className="flex items-center gap-1.5">
            <p className="text-14-regular text-gray-500">
              {patient.id} · {ageOf(patient.dateOfBirth)} years · {patient.sex}
            </p>
            <RecordChip complete={!incomplete} />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Button variant="neutral" onClick={onEdit}>
            Edit patient
          </Button>
          <Button disabled={!canCreate} onClick={onCreateVisit}>
            Create ER visit
          </Button>
        </div>
      </div>

      {activeVisit && <ActiveVisitBanner visit={activeVisit} />}
      {incomplete && !dismissedMissing && (
        <Alert
          type="warning"
          title="This record is incomplete"
          onDismiss={() => setDismissedMissing(true)}
        >
          Missing: {missingSentence(patient.missing)}. Complete the record before creating a visit.
        </Alert>
      )}
    </section>
  )
}

/** "Current visit … already in the active queue" banner with a live waiting timer. */
function ActiveVisitBanner({ visit }: { visit: Visit }) {
  const navigate = useNavigate()
  const now = useNow()
  const waited = (now - new Date(visit.arrivedAt).getTime()) / 1000
  const timer = visit.priority ? getTimer(waited, MAX_WAIT_SECONDS[visit.priority]) : null

  return (
    <div className="flex items-center gap-3 rounded-[10px] border border-primary-200 bg-primary-25 p-4">
      <p className="min-w-0 flex-1 text-14-medium text-gray-800">
        Current visit {visit.id} · This patient is already in the active queue, so a new visit
        cannot be created.
      </p>
      {visit.priority ? <PriorityBadge level={visit.priority} /> : <PendingTag />}
      {timer && <WaitingTimer size="compact" state={timer.state} label={timer.label} />}
      <StatusBadge status={visit.status} />
      <Button variant="neutral" onClick={() => navigate(`/reception/visits/${visit.id}`)}>
        View visit
      </Button>
    </div>
  )
}
