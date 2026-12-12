import { useNavigate } from 'react-router'
import { Button, InfoField } from '@/components/ui'
import { formatDayTime, formatTime } from '@/lib/dates'
import { eventAt } from '@/lib/visit'
import type { CaseBundle } from '@/types/models'
import { CaseCard, CaseNote, FieldGrid } from '../shared/CaseCard'
import { canOrderXray, nextSteps } from '../shared/caseProgress'
import { doctorPaths, viewNames, type CaseTab } from '../shared/caseText'
import { StepList } from '../shared/StepList'
import { useTakeCase } from '../shared/useTakeCase'
import { useCurrentUser } from '@/features/shared/profile/useCurrentUser'
import { useCaseContext } from './caseContext'

const PRIORITY_NAME = { critical: 'Critical', urgent: 'Urgent', normal: 'Normal' }

function triageText({ visit, imagingRequests }: CaseBundle): string {
  const { priority, prioritySetAt } = visit
  if (priority && visit.aiUnavailable)
    return `${PRIORITY_NAME[priority]} by default · AI unavailable`
  if (priority) {
    return `${PRIORITY_NAME[priority]} · set by system${prioritySetAt ? ` ${formatTime(prioritySetAt)}` : ''}`
  }
  return `No AI priority yet · ${imagingRequests.length ? 'awaiting analysis' : 'no X-ray'}`
}

/** Case Details › Overview (Figma 4041:18319; before the X-ray 4541:58345; requested 4542:59246). */
export function OverviewPage() {
  const { bundle } = useCaseContext()
  const { visit, imagingRequests } = bundle
  const { data: me } = useCurrentUser()
  const imaging = imagingRequests.at(-1)
  const takenAt = eventAt(visit, 'assigned') ?? imaging?.requestedAt
  const doctor = visit.assignedDoctor
  const mine = doctor?.id === me?.id

  return (
    <div className="grid grid-cols-[minmax(0,520fr)_minmax(0,548fr)] items-start gap-4">
      <CaseCard title="Visit summary">
        <FieldGrid>
          <InfoField label="Reason for visit" value={visit.reasonForVisit} />
          <InfoField label="Arrival" value={formatDayTime(visit.arrivalTime)} />
          <InfoField
            label="Triage"
            value={triageText(bundle)}
            className="min-[1440px]:whitespace-nowrap"
          />
          {doctor && !mine ? (
            <InfoField label="Assigned to" value={doctor.name} />
          ) : (
            <InfoField
              label="Assigned to you"
              value={doctor && takenAt ? formatDayTime(takenAt) : 'Not assigned yet'}
            />
          )}
          <InfoField
            label="Requested imaging"
            value={imaging ? `${imaging.exam} · ${viewNames(imaging)}` : 'None yet'}
          />
          <InfoField label="Registered by" value={`${visit.createdBy} (Reception)`} />
        </FieldGrid>
      </CaseCard>
      <CaseCard title="Your next steps" tight>
        <StepList steps={nextSteps(bundle)} />
        <StepButtons />
        <CaseNote>
          AI results are decision support only. You make the final clinical decision.
        </CaseNote>
      </CaseCard>
    </div>
  )
}

/** The buttons under the steps change with the stage of the X-ray. */
function StepButtons() {
  const { bundle, closed } = useCaseContext()
  const { visit, images, imagingRequests } = bundle
  const navigate = useNavigate()
  const take = useTakeCase()
  const open = (tab: CaseTab | 'request-xray') => () => navigate(doctorPaths.case(visit.id, tab))
  const start = (tab: CaseTab) => () => take.mutate(visit, { onSuccess: open(tab) })

  if (imagingRequests.length === 0) {
    if (closed) return null
    return (
      <>
        {canOrderXray(visit) && <Button onClick={open('request-xray')}>Request X-ray</Button>}
        <Button variant="neutral" loading={take.isPending} onClick={start('diagnosis')}>
          No X-ray needed · Record diagnosis
        </Button>
      </>
    )
  }
  if (images.length === 0) return <Button disabled>Waiting for X-ray upload</Button>
  return (
    <Button
      loading={take.isPending}
      onClick={
        visit.status === 'waiting_doctor' || visit.status === 'called'
          ? start('xray')
          : open('xray')
      }
    >
      Open X-ray &amp; AI
    </Button>
  )
}
