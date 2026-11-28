import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { queryKeys, updatePatient } from '@/api'
import { Alert, Button, DateInput, Modal, Select, TextInput } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { cn } from '@/lib/cn'
import type { Patient } from '@/types/models'
import {
  editPatientSchema,
  toFormValues,
  toUpdate,
  type EditPatientValues,
} from './editPatientSchema'

const genderOptions = [
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
]

/** Form card (Figma: gray/50 border, 20×18 padding, 16px gap, 16/semibold title). */
function FormCard({
  title,
  children,
  className,
}: {
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'flex flex-col gap-4 rounded-xl border border-gray-50 bg-gray-25 px-5 py-[18px]',
        className,
      )}
    >
      <h2 className="text-16-semibold text-gray-800">{title}</h2>
      {children}
    </section>
  )
}

type EditPatientFormProps = {
  patient: Patient
  onSaved: () => void
  onLeave: () => void
}

/**
 * Edit Patient form (Figma 4168:33205). Edited 4168:33388, Validation errors 4168:33523, Save confirmation 4168:33985,
 * Discard changes 4168:34043, Save error 4168:34101, Saving 4176:34150.
 */
export function EditPatientForm({ patient, onSaved, onLeave }: EditPatientFormProps) {
  const queryClient = useQueryClient()
  const [dialog, setDialog] = useState<'confirm' | 'discard' | null>(null)
  const [saveFailed, setSaveFailed] = useState(false)
  const { register, control, handleSubmit, formState, trigger } = useForm<EditPatientValues>({
    resolver: zodResolver(editPatientSchema),
    defaultValues: toFormValues(patient),
    mode: 'onChange',
  })
  const { errors, isDirty, isValid } = formState

  const mutation = useMutation({
    mutationFn: (values: EditPatientValues) => updatePatient(patient.id, toUpdate(values)),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.patients.detail(patient.id), updated)
      void queryClient.invalidateQueries({ queryKey: queryKeys.patients.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.receptionDashboard.all })
      onSaved()
    },
    onError: () => setSaveFailed(true),
  })
  const saving = mutation.isPending

  const save = handleSubmit((values) => {
    setDialog(null)
    setSaveFailed(false)
    mutation.mutate(values)
  })

  useDemoKeys({
    E: () => void trigger(),
    F: () => useDemoStore.getState().armFailure(),
  })

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        if (isDirty && isValid && !saving) setDialog('confirm')
      }}
      className="flex flex-1 flex-col"
    >
      {saveFailed && (
        <Alert
          type="error"
          title="Could not save your changes"
          actionLabel="Retry"
          onAction={() => void save()}
          onDismiss={() => setSaveFailed(false)}
          className="mt-6"
        >
          The patient's information was not updated. The changes you entered are still here. Check
          your connection and try again.
        </Alert>
      )}

      <div
        className={cn(
          'grid min-h-[620px] grid-cols-2 items-start gap-4',
          saveFailed ? 'mt-3.5' : 'mt-9',
        )}
      >
        <div className="flex flex-col gap-3">
          <FormCard title="Identification">
            <TextInput label="National ID (read-only)" value={patient.nationalId ?? '—'} readOnly />
          </FormCard>
          <FormCard title="Personal details">
            <TextInput label="Full name *" error={errors.name?.message} {...register('name')} />
            <div className="flex items-start gap-3">
              <Controller
                control={control}
                name="dateOfBirth"
                render={({ field }) => (
                  <DateInput
                    label="Date of birth *"
                    display="numeric"
                    max={new Date().toISOString().slice(0, 10)}
                    error={errors.dateOfBirth?.message}
                    className="min-w-0 flex-1"
                    {...field}
                  />
                )}
              />
              <Controller
                control={control}
                name="sex"
                render={({ field }) => (
                  <Select
                    label="Gender *"
                    options={genderOptions}
                    error={errors.sex?.message}
                    className="w-[240px] shrink-0"
                    {...field}
                  />
                )}
              />
            </div>
          </FormCard>
        </div>

        <div className="flex flex-col gap-3">
          <FormCard title="Contact information">
            <TextInput
              label="Phone number *"
              type="tel"
              error={errors.phone?.message}
              {...register('phone')}
            />
            <div className="flex items-start gap-3">
              <TextInput
                label="Emergency contact name *"
                placeholder="Enter name"
                error={errors.emergencyName?.message}
                className="min-w-0 flex-1"
                {...register('emergencyName')}
              />
              <TextInput
                label="Emergency contact phone *"
                type="tel"
                placeholder="Enter phone"
                error={errors.emergencyPhone?.message}
                className="min-w-0 flex-1"
                {...register('emergencyPhone')}
              />
            </div>
          </FormCard>
          <FormCard title="Clinical information">
            <p className="text-14-regular text-gray-500">
              Allergies, medical conditions, reports, X-ray images and AI analysis are managed by
              authorised clinical staff and can’t be edited from reception.
            </p>
          </FormCard>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-3 rounded-xl border border-gray-50 bg-gray-25 px-5 py-3">
        <Button
          variant="neutral"
          disabled={saving}
          onClick={() => (isDirty ? setDialog('discard') : onLeave())}
        >
          Cancel
        </Button>
        <Button type="submit" loading={saving} disabled={!isDirty || !isValid}>
          {saving ? 'Saving...' : 'Save changes'}
        </Button>
      </div>

      <Modal
        open={dialog === 'confirm'}
        tone="info"
        title="Save changes?"
        description="Are you sure you want to save the changes made to this patient’s information?"
        onClose={() => setDialog(null)}
        actions={
          <>
            <Button variant="neutral" onClick={() => setDialog(null)}>
              Cancel
            </Button>
            <Button onClick={() => void save()}>Save changes</Button>
          </>
        }
      />
      <Modal
        open={dialog === 'discard'}
        tone="warning"
        title="Discard changes?"
        description="You have unsaved changes. Are you sure you want to discard them?"
        onClose={() => setDialog(null)}
        actions={
          <>
            <Button variant="neutral" onClick={() => setDialog(null)}>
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
