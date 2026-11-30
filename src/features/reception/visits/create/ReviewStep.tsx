import { CircleCheckBig } from 'lucide-react'
import { Button } from '@/components/ui'
import { useNow } from '@/hooks/useNow'
import { formatDayTime } from '@/lib/dates'
import { formatPhone } from '@/lib/patientRecord'
import type { Patient } from '@/types/models'
import { DetailLine, VisitCard } from '../shared/VisitCards'

const nextSteps = [
  'The visit is created and linked to this patient record.',
  'The patient joins the doctor queue for a first exam.',
  'If the doctor orders an X-ray, the system sets priority and waiting time after the AI analysis.',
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
          <DetailLine label="Name">{patient.fullName}</DetailLine>
          <DetailLine label="Patient file">{patient.patientCode}</DetailLine>
          <DetailLine label="Phone">{formatPhone(patient.phone) || '—'}</DetailLine>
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
            Waiting for the first doctor exam (no priority yet)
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
