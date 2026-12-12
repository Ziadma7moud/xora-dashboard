import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { createPatient, DuplicatePatientError, getPatient, queryKeys } from '@/api'
import { Alert, Button, Modal } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { cn } from '@/lib/cn'
import { seedId } from '@/mocks/ids'
import type { Patient } from '@/types/models'
import { FormActionBar } from '../shared/FormCard'
import { DuplicatePatientNotice } from './DuplicatePatientNotice'
import { RegisterPatientFields } from './RegisterPatientFields'
import {
  compactNationalId,
  emptyRegisterValues,
  registerPatientSchema,
  toNewPatient,
  type RegisterPatientValues,
} from './registerPatientSchema'

/** Patient whose national ID the server rejected as already registered. */
type Duplicate = { nationalId: string; patient: Patient; noticeOpen: boolean }

/** Seeded patient the demo "D" key re-registers (Figma 2506:31427 shows Mona Said). */
const DEMO_DUPLICATE_ID = seedId('patient', 4182)

type RegisterPatientFormProps = {
  onRegistered: (patient: Patient) => void
  onLeave: () => void
  onOpenPatient: (patientId: string) => void
}

/**
 * Register new patient form (Figma 2491:29729). Fill form 2495:30256, Validation errors 2506:31282,
 * Duplicate patient 2506:31427, Cancel with unsaved changes 2497:30807, Saving 2495:30558,
 * Save failed 2506:31572.
 */
export function RegisterPatientForm({
  onRegistered,
  onLeave,
  onOpenPatient,
}: RegisterPatientFormProps) {
  const queryClient = useQueryClient()
  const [discardOpen, setDiscardOpen] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const [duplicate, setDuplicate] = useState<Duplicate | null>(null)
  const form = useForm<RegisterPatientValues>({
    resolver: zodResolver(registerPatientSchema),
    defaultValues: emptyRegisterValues,
    mode: 'onTouched',
  })
  const { control, handleSubmit, formState, reset, trigger } = form
  const { isDirty, isValid } = formState
  const nationalId = useWatch({ control, name: 'nationalId' })

  // The duplicate message stays on the field until the national ID is changed.
  const isDuplicateId = !!duplicate && compactNationalId(nationalId) === duplicate.nationalId
  const showNotice = isDuplicateId && duplicate.noticeOpen

  const mutation = useMutation({
    mutationFn: (values: RegisterPatientValues) => createPatient(toNewPatient(values)),
    onSuccess: (patient) => {
      queryClient.setQueryData(queryKeys.patients.detail(patient.id), patient)
      void queryClient.invalidateQueries({ queryKey: queryKeys.patients.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.receptionDashboard.all })
      onRegistered(patient)
    },
    onError: (error, values) => {
      if (error instanceof DuplicatePatientError) {
        setDuplicate({
          nationalId: compactNationalId(values.nationalId),
          patient: error.existing,
          noticeOpen: true,
        })
      } else {
        setSaveFailed(true)
      }
    },
  })
  const saving = mutation.isPending

  const save = handleSubmit((values) => {
    setSaveFailed(false)
    mutation.mutate(values)
  })

  const clearForm = () => {
    reset(emptyRegisterValues)
    setSaveFailed(false)
    setDuplicate(null)
  }

  useDemoKeys({
    E: () => void trigger(),
    F: () => useDemoStore.getState().armFailure(),
    O: () => useDemoStore.getState().toggleOffline(),
    // Fill the form with an already-registered national ID and submit it.
    D: () =>
      void queryClient
        .fetchQuery({
          queryKey: queryKeys.patients.detail(DEMO_DUPLICATE_ID),
          queryFn: () => getPatient(DEMO_DUPLICATE_ID),
        })
        .then((p) => {
          reset(
            {
              nationalId: p.nationalId ?? '',
              name: p.fullName,
              dateOfBirth: p.dateOfBirth,
              gender: p.gender,
              phone: '010 0000 0000',
              emergencyName: 'Hany Said',
              emergencyPhone: '010 0000 0001',
              address: '',
              allergies: 'No known allergies',
              conditions: 'None reported',
            },
            { keepDefaultValues: true },
          )
          void save()
        }),
  })

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        if (isDirty && isValid && !isDuplicateId && !saving) void save()
      }}
      className="flex flex-1 flex-col"
    >
      {saveFailed && (
        <Alert
          type="error"
          title="Could not save the patient record"
          actionLabel="Retry"
          onAction={() => void save()}
          onDismiss={() => setSaveFailed(false)}
          prominent
          className="mt-6"
        >
          Nothing was saved, and the information you entered is still here. Check your connection
          and try again.
        </Alert>
      )}
      {showNotice && duplicate && (
        <DuplicatePatientNotice
          patient={duplicate.patient}
          onOpen={() => onOpenPatient(duplicate.patient.id)}
          onDismiss={() => setDuplicate({ ...duplicate, noticeOpen: false })}
        />
      )}

      <RegisterPatientFields
        form={form}
        nationalIdError={isDuplicateId ? 'This national ID is already registered.' : undefined}
        className={cn(
          showNotice ? 'mt-3.5' : saveFailed ? 'mt-3 min-h-[612px]' : 'mt-9 min-h-[612px]',
        )}
      />

      <FormActionBar className="mt-6">
        {isDirty && (
          <Button variant="text" disabled={saving} onClick={clearForm}>
            Clear form
          </Button>
        )}
        <Button
          variant="neutral"
          disabled={saving}
          onClick={() => (isDirty ? setDiscardOpen(true) : onLeave())}
        >
          Cancel
        </Button>
        <Button type="submit" loading={saving} disabled={!isDirty || !isValid || isDuplicateId}>
          {saving ? 'Saving...' : 'Save patient'}
        </Button>
      </FormActionBar>

      <Modal
        open={discardOpen}
        tone="warning"
        title="Discard this registration?"
        description="The patient has not been saved. If you leave now, the information you entered will be lost."
        onClose={() => setDiscardOpen(false)}
        actions={
          <>
            <Button variant="neutral" onClick={() => setDiscardOpen(false)}>
              Keep editing
            </Button>
            <Button variant="destructive" onClick={onLeave}>
              Discard changes
            </Button>
          </>
        }
      />
    </form>
  )
}
