import { Avatar, Button, Checkbox } from '@/components/ui'
import type { Patient } from '@/types/models'
import { formatPhone } from '@/lib/patientRecord'
import { Detail } from '../../patients/details/DetailCard'
import { VisitCard } from '../shared/VisitCards'
import { birthDate, patientMeta, shortDate } from '../shared/visitText'
import { PatientSearchCard } from './PatientSearchCard'

type PatientStepProps = {
  /** `null` = no patient chosen yet, or "Change patient" was pressed: show the search. */
  patient: Patient | null
  loading: boolean
  confirmed: boolean
  onConfirmedChange: (checked: boolean) => void
  onSelect: (patientId: string) => void
  onChange: () => void
  onRegister: () => void
}

/**
 * Step 1 — Patient (2548:47473), Patient confirmed 2550:49627, Change patient (search) 2550:49752,
 * Patient already has an open visit 2550:49877 (alert rendered by the page).
 */
export function PatientStep(props: PatientStepProps) {
  const { patient, loading } = props
  return (
    <div className="flex min-h-0 flex-1 items-start gap-4">
      <div className="flex min-w-0 flex-1 flex-col">
        {loading ? (
          <VisitCard title="Confirm the patient">
            <div role="status" className="flex animate-pulse items-center gap-[14px]">
              <span className="sr-only">Loading patient…</span>
              <div className="size-14 rounded-full bg-gray-50" />
              <div className="flex flex-col gap-2">
                <div className="h-3.5 w-[180px] rounded bg-gray-50" />
                <div className="h-3 w-[220px] rounded bg-gray-50" />
              </div>
            </div>
          </VisitCard>
        ) : patient ? (
          <ConfirmPatientCard {...props} patient={patient} />
        ) : (
          <PatientSearchCard onSelect={props.onSelect} />
        )}
      </div>
      <VisitCard title="New patient?" gap="gap-4" className="w-[340px] shrink-0">
        <p className="text-14-regular text-gray-700">
          A visit is for a patient who already has a record. If this is a new patient, register them
          first.
        </p>
        <Button variant="neutral" className="w-full" onClick={props.onRegister}>
          Register new patient
        </Button>
      </VisitCard>
    </div>
  )
}

function ConfirmPatientCard({
  patient,
  confirmed,
  onConfirmedChange,
  onChange,
}: PatientStepProps & { patient: Patient }) {
  return (
    <VisitCard title="Confirm the patient">
      <div className="flex items-center gap-[14px]">
        <Avatar name={patient.fullName} size="hero" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="truncate text-20-semibold text-gray-800">{patient.fullName}</p>
          <p className="truncate text-14-regular text-gray-500">{patientMeta(patient)}</p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <Detail label="Date of birth" value={birthDate(patient.dateOfBirth)} />
        <Detail label="Phone number" value={formatPhone(patient.phone) || '—'} />
        <Detail label="Registered on" value={shortDate(patient.createdAt)} />
      </div>
      <Checkbox
        label="I have checked that this is the correct patient"
        checked={confirmed}
        onChange={(e) => onConfirmedChange(e.target.checked)}
      />
      <div>
        <Button variant="neutral" onClick={onChange}>
          Change patient
        </Button>
      </div>
    </VisitCard>
  )
}
