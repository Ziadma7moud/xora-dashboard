import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { updateMedicalHistory } from '@/api'
import { Alert, Button, Select, TextArea, TextInput } from '@/components/ui'
import { toast } from '@/store/toastStore'
import type { Patient } from '@/types/models'
import { CaseCard } from '../shared/CaseCard'
import { failureText, useRefreshCases } from '../shared/useTakeCase'
import {
  BLOOD_TYPE_OPTIONS,
  medicalHistorySchema,
  PREGNANCY_OPTIONS,
  SMOKING_OPTIONS,
  toHistoryInput,
  toHistoryValues,
  type MedicalHistoryValues,
} from './medicalHistorySchema'

/**
 * The optional part of the patient record, filled in by the doctor. Figma shows these fields but no
 * way to edit them (docs/figma-issues.md), so the form takes the place of "Conditions & surgeries".
 */
export function MedicalHistoryForm({
  patient,
  onClose,
}: {
  patient: Patient
  onClose: () => void
}) {
  const refresh = useRefreshCases()
  const [before] = useState(() => toHistoryValues(patient))
  const form = useForm<MedicalHistoryValues>({
    resolver: zodResolver(medicalHistorySchema),
    defaultValues: before,
  })
  const { errors, isDirty } = form.formState
  const save = useMutation({
    mutationFn: (values: MedicalHistoryValues) =>
      updateMedicalHistory(patient.id, toHistoryInput(values, before)),
    onSuccess: async () => {
      await refresh()
      toast({ type: 'success', title: 'Medical history saved' })
      onClose()
    },
  })
  const saving = save.isPending
  const submit = form.handleSubmit((values) => save.mutate(values))

  const select = (
    name: 'bloodType' | 'pregnancyStatus' | 'smoking',
    label: string,
    options: typeof SMOKING_OPTIONS,
  ) => (
    <Controller
      control={form.control}
      name={name}
      render={({ field }) => (
        <Select
          label={label}
          options={options}
          value={field.value}
          onChange={field.onChange}
          onBlur={field.onBlur}
          disabled={saving}
        />
      )}
    />
  )
  const area = (name: 'currentMedications' | 'pastSurgeries' | 'familyHistory', label: string) => (
    <TextArea
      label={label}
      rows={2}
      disabled={saving}
      error={errors[name]?.message}
      {...form.register(name)}
    />
  )

  return (
    <CaseCard title="Edit medical history">
      <form noValidate onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
        {save.isError && (
          <Alert type="error" title="Could not save the medical history">
            Your entries are kept. {failureText(save.error)}
          </Alert>
        )}
        <div className="grid grid-cols-2 gap-4 *:min-w-0">
          {select('bloodType', 'Blood type', BLOOD_TYPE_OPTIONS)}
          {select('smoking', 'Smoking', SMOKING_OPTIONS)}
        </div>
        {patient.gender === 'female' &&
          select('pregnancyStatus', 'Pregnancy status', PREGNANCY_OPTIONS)}
        {area('currentMedications', 'Current medications')}
        {area('pastSurgeries', 'Previous surgeries')}
        {area('familyHistory', 'Family history')}
        <TextInput
          label="Address"
          disabled={saving}
          error={errors.address?.message}
          {...form.register('address')}
        />
        <div className="flex justify-end gap-3">
          <Button variant="neutral" disabled={saving} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} disabled={!isDirty}>
            Save
          </Button>
        </div>
      </form>
    </CaseCard>
  )
}
