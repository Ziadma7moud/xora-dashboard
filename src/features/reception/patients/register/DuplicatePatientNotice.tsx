import { Alert, Button, PatientCard } from '@/components/ui'
import { ageOf } from '@/lib/patientRecord'
import type { Patient } from '@/types/models'

/**
 * "Duplicate patient" (Figma 2506:31427): warning banner + the patient who already has this
 * national ID, with a shortcut to their record.
 */
export function DuplicatePatientNotice({
  patient,
  onOpen,
  onDismiss,
}: {
  patient: Patient
  onOpen: () => void
  onDismiss: () => void
}) {
  return (
    <>
      <Alert
        type="warning"
        title="A patient with this national ID already exists"
        onDismiss={onDismiss}
        className="mt-6"
      >
        Open the existing record instead of creating a new one.
      </Alert>
      <div className="mt-3 flex items-center gap-4">
        <PatientCard
          name={patient.name}
          patientId={patient.id}
          ageSex={`${ageOf(patient.dateOfBirth)} years · ${patient.sex}`}
          phone={patient.phone || undefined}
          onOpen={onOpen}
        />
        <Button variant="neutral" onClick={onOpen}>
          Open existing record
        </Button>
      </div>
    </>
  )
}
