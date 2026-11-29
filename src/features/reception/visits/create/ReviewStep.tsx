import { CircleCheckBig } from 'lucide-react'
import { Button } from '@/components/ui'
import { useNow } from '@/hooks/useNow'
import { formatDayTime } from '@/lib/dates'
import type { Patient } from '@/types/models'
import { DetailLine, VisitCard } from '../shared/VisitCards'

const nextSteps = [
  'The visit is created and linked to this patient record.',
  'The patient joins the queue as awaiting priority.',
  'Priority and waiting time are set by the system after assessment.',
]

/** Step 3 — Review & confirm (2548:48244). */
export function ReviewStep({
  patient,
  complaint,
  onChangePatient,
  onEditDetails,
}: {
  patient: Patient
  complaint: string
  onChangePatient: () => void
  onEditDetails: () => void
}) {
  const now = useNow(30_000)
  return (
    <div className="flex min-h-0 flex-1 items-start gap-4">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <VisitCard
          title="Patient"
          action={
            <Button variant="text" onClick={onChangePatient}>
              Change
            </Button>
          }
        >
          <DetailLine label="Name">{patient.name}</DetailLine>
          <DetailLine label="Patient file">{patient.id}</DetailLine>
          <DetailLine label="Phone">{patient.phone || '—'}</DetailLine>
        </VisitCard>
        <VisitCard
          title="Visit details"
          action={
            <Button variant="text" onClick={onEditDetails}>
              Edit
            </Button>
          }
        >
          <DetailLine label="Reason for visit">{complaint}</DetailLine>
          <DetailLine label="Arrival time">{formatDayTime(new Date(now).toISOString())}</DetailLine>
          <DetailLine label="Queue status">
            Awaiting imaging and analysis (priority set by the system)
          </DetailLine>
        </VisitCard>
      </div>

      <VisitCard title="What happens next" gap="gap-3" className="w-[340px] shrink-0">
        {nextSteps.map((text) => (
          <p key={text} className="flex items-start gap-2 text-14-regular text-gray-700">
            <CircleCheckBig className="size-4 shrink-0 text-primary-500" aria-hidden />
            {text}
          </p>
        ))}
      </VisitCard>
    </div>
  )
}
