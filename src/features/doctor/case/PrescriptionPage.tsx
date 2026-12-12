import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { savePrescription } from '@/api'
import { Alert, Button, TextArea } from '@/components/ui'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { formatTime } from '@/lib/dates'
import { hasAllergy } from '@/lib/patientRecord'
import type { PrescriptionInput } from '@/types/models'
import { CaseCard, CaseFooter } from '../shared/CaseCard'
import { isWaitingForXray } from '../shared/caseProgress'
import { doctorPaths } from '../shared/caseText'
import { useCaseSave } from '../shared/useCaseSave'
import { keptValues, useKeptForm } from '../shared/useKeptForm'
import { saveFailure } from '../shared/useTakeCase'
import { useCaseContext } from './caseContext'
import { LockedTab } from './LockedTab'
import { MedicationRows } from './MedicationRows'
import {
  allergyConflict,
  drugName,
  emptyMedication,
  filledRows,
  prescriptionSchema,
  toPrescriptionInput,
  toPrescriptionValues,
  type PrescriptionValues,
} from './prescriptionSchema'

/**
 * Case Details › Prescription (Figma 4042:22482; allergy conflict 4043:22714; saved 4043:22949;
 * save failed 4043:23180). Demo key: E validation errors. F makes the next save fail.
 */
export function PrescriptionPage() {
  const { bundle } = useCaseContext()
  return isWaitingForXray(bundle.visit) ? <LockedTab /> : <PrescriptionForm />
}

function PrescriptionForm() {
  const { bundle, closed } = useCaseContext()
  const { visit, patient, prescription: saved } = bundle
  const navigate = useNavigate()
  const [dismissed, setDismissed] = useState<string | null>(null)
  const [initial] = useState(() =>
    keptValues(visit.id, 'prescription', toPrescriptionValues(saved)),
  )
  const form = useForm<PrescriptionValues>({
    resolver: zodResolver(prescriptionSchema) as never,
    defaultValues: initial,
  })
  const keep = useKeptForm(visit.id, 'prescription', form, toPrescriptionValues(saved))
  const list = useFieldArray({ control: form.control, name: 'medications' })
  const rows = useWatch({ control: form.control, name: 'medications' })
  const save = useCaseSave(visit, (input: PrescriptionInput) => savePrescription(visit.id, input))
  const submit = form.handleSubmit((values) =>
    save.mutate(toPrescriptionInput(values), { onSuccess: () => keep.markSaved(values) }),
  )
  useDemoKeys({ E: () => void form.trigger() })

  const conflict = rows.find((m) => allergyConflict(patient.allergies, m.name))
  const count = filledRows(rows).length
  const isSaved = !!saved && !keep.unsaved

  let message = `${count} ${count === 1 ? 'medication' : 'medications'}`
  if (conflict) message = 'Fix the allergy conflict to save.'
  else if (save.isPending) message = 'Saving prescription…'
  else if (save.isError && keep.unsaved) {
    message = saveFailure(save.error, 'Could not save. Your prescription is kept — try again.')
  } else if (isSaved) message = `Saved at ${formatTime(saved.savedAt)} by ${saved.doctor}`
  else if (closed) message = 'Not needed for this case'

  const remove = (index: number) => {
    if (list.fields.length > 1) list.remove(index)
    else list.update(index, emptyMedication)
  }
  const cancel = () => {
    const values = toPrescriptionValues(saved)
    form.reset(values)
    keep.markSaved(values)
    navigate(doctorPaths.case(visit.id))
  }

  return (
    <form noValidate onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
      {conflict && dismissed !== conflict.name && (
        <Alert
          type="error"
          title={`Allergy conflict: ${drugName(conflict.name)}`}
          onDismiss={() => setDismissed(conflict.name)}
        >
          This medication contains {allergyConflict(patient.allergies, conflict.name)}. Choose
          another medication to save the prescription.
        </Alert>
      )}
      {!conflict && hasAllergy(patient.allergies) && dismissed !== 'allergy' && (
        <Alert
          type="warning"
          title={`Allergy on record: ${patient.allergies}`}
          onDismiss={() => setDismissed('allergy')}
        >
          Check every medication against the patient’s allergies before saving.
        </Alert>
      )}
      <div inert={save.isPending}>
        <CaseCard
          title="Medications"
          tight
          action={
            !closed && (
              <Button variant="text" onClick={() => list.append(emptyMedication)}>
                + Add medication
              </Button>
            )
          }
        >
          <MedicationRows
            form={form}
            rows={list.fields}
            allergies={patient.allergies}
            disabled={closed}
            onRemove={remove}
          />
          <TextArea
            className="min-h-[140px]"
            label="Instructions to patient"
            readOnly={closed}
            {...form.register('instructions')}
          />
        </CaseCard>
      </div>
      <CaseFooter message={message}>
        {!closed && (
          <>
            <Button variant="neutral" disabled={save.isPending} onClick={cancel}>
              Cancel
            </Button>
            {isSaved ? (
              <Button
                key="continue"
                onClick={() => navigate(doctorPaths.case(visit.id, 'complete'))}
              >
                Continue
              </Button>
            ) : (
              <Button key="save" type="submit" loading={save.isPending} disabled={!!conflict}>
                Save prescription
              </Button>
            )}
          </>
        )}
      </CaseFooter>
    </form>
  )
}
