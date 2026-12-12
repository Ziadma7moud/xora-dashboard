import { useQuery } from '@tanstack/react-query'
import { Controller, type FieldArrayWithId, type UseFormReturn } from 'react-hook-form'
import { getMedications, queryKeys } from '@/api'
import { Select } from '@/components/ui'
import {
  allergyConflict,
  DOSES,
  DURATIONS,
  FREQUENCIES,
  ROUTES,
  type MedicationValues,
  type PrescriptionValues,
} from './prescriptionSchema'

type Option = { value: string; label: string }

const COLUMNS = 'grid grid-cols-[minmax(0,300fr)_repeat(4,minmax(0,171.5fr))] gap-3'

/** A value saved from another list stays selectable. */
const options = (values: string[], current: string): Option[] =>
  (current && !values.includes(current) ? [current, ...values] : values).map((value) => ({
    value,
    label: value,
  }))

/** One line per medication; only the first one has labels (Figma 4042:22604). */
export function MedicationRows({
  form,
  rows,
  allergies,
  disabled,
  onRemove,
}: {
  form: UseFormReturn<PrescriptionValues>
  rows: FieldArrayWithId<PrescriptionValues, 'medications'>[]
  allergies: string | undefined
  disabled: boolean
  onRemove: (index: number) => void
}) {
  const medications = useQuery({
    queryKey: queryKeys.medications(),
    queryFn: () => getMedications(),
    staleTime: Infinity,
  })
  const columns: {
    key: keyof MedicationValues
    label: string
    placeholder: string
    choices: (current: string) => Option[]
  }[] = [
    {
      key: 'name',
      label: 'Medication',
      placeholder: medications.isError
        ? 'Could not load the medication list'
        : 'Select a medication',
      choices: (v) => [
        // Figma has no control to take a medication off the list again.
        ...(v ? [{ value: '', label: 'Remove medication' }] : []),
        ...options(medications.data ?? [], v),
      ],
    },
    { key: 'dose', label: 'Dose', placeholder: 'Select', choices: (v) => options(DOSES, v) },
    { key: 'route', label: 'Route', placeholder: 'Select', choices: () => ROUTES },
    {
      key: 'frequency',
      label: 'Frequency',
      placeholder: 'Select',
      choices: (v) => options(FREQUENCIES, v),
    },
    {
      key: 'duration',
      label: 'Duration',
      placeholder: 'Select',
      choices: (v) => options(DURATIONS, v),
    },
  ]

  return rows.map((row, i) => (
    <div key={row.id} className={COLUMNS}>
      {columns.map(({ key, label, placeholder, choices }) => (
        <Controller
          key={key}
          control={form.control}
          name={`medications.${i}.${key}`}
          render={({ field, fieldState }) => {
            const conflict = key === 'name' ? allergyConflict(allergies, field.value) : null
            return (
              <Select
                className={i === 0 ? 'min-h-[84px]' : 'min-h-[62px]'}
                label={i === 0 ? label : undefined}
                placeholder={placeholder}
                options={choices(field.value)}
                value={field.value}
                onChange={(value) =>
                  key === 'name' && !value ? onRemove(i) : field.onChange(value)
                }
                error={conflict ? `Conflicts with ${conflict} allergy.` : fieldState.error?.message}
                disabled={disabled}
              />
            )
          }}
        />
      ))}
    </div>
  ))
}
