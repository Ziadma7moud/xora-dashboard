import type { UseFormReturn } from 'react-hook-form'
import { Alert, TextArea, TextInput } from '@/components/ui'
import { useNow } from '@/hooks/useNow'
import { formatDayTime } from '@/lib/dates'
import { formatPhone } from '@/lib/patientRecord'
import type { Patient } from '@/types/models'
import { DetailLine, PatientIdentity, VisitCard } from '../shared/VisitCards'
import { birthDate, shortDate } from '../shared/visitText'
import type { VisitDetailsValues } from './visitDetailsSchema'

const SIDE_LABEL = 'w-[90px]'

/** Step 2 — Visit details (2548:48116), validation 2550:50163. */
export function VisitDetailsStep({
  form,
  patient,
  noteDismissed,
  onDismissNote,
}: {
  form: UseFormReturn<VisitDetailsValues>
  patient: Patient
  noteDismissed: boolean
  onDismissNote: () => void
}) {
  // Arrival time is set by the server on creation; until then it reads the current time.
  const now = useNow(30_000)
  const { register, formState } = form

  return (
    <div className="flex min-h-0 flex-1 items-start gap-4">
      <VisitCard title="Visit details" className="flex-1">
        <TextArea
          label="Reason for visit *"
          placeholder="Describe why the patient came in, in their own words"
          error={formState.errors.complaint?.message}
          {...register('complaint')}
        />
        <TextInput
          label="Arrival time"
          readOnly
          value={formatDayTime(new Date(now).toISOString())}
          helper="Set automatically when the visit is created."
        />
        {!noteDismissed && (
          <Alert
            title="Priority and waiting time are set by the system"
            onDismiss={onDismissNote}
            className="px-4 py-5"
          >
            They follow the AI analysis and the project’s priority rules. Reception does not choose
            them.
          </Alert>
        )}
      </VisitCard>

      <VisitCard title="Patient" gap="gap-3" className="w-[340px] shrink-0">
        <PatientIdentity patient={patient} />
        <DetailLine label="Phone" labelWidth={SIDE_LABEL}>
          {formatPhone(patient.phone) || '—'}
        </DetailLine>
        <DetailLine label="Date of birth" labelWidth={SIDE_LABEL}>
          {birthDate(patient.dateOfBirth)}
        </DetailLine>
        <DetailLine label="Registered" labelWidth={SIDE_LABEL}>
          {shortDate(patient.createdAt)}
        </DetailLine>
      </VisitCard>
    </div>
  )
}
