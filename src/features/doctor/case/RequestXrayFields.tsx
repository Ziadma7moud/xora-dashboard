import { Controller, useWatch, type UseFormReturn } from 'react-hook-form'
import { Checkbox, RadioButton, Select, TextArea } from '@/components/ui'
import { OptionGroup, OptionTile } from './OptionTile'
import { ALL_AREAS, EXAM_AREAS, VIEWS, type RequestXrayValues } from './requestXraySchema'

const toOptions = (values: string[]) => values.map((value) => ({ value, label: value }))
const SIDES = [
  { value: 'right', label: 'Right' },
  { value: 'left', label: 'Left' },
] as const

/** Fields of the Request X-ray form (Figma "X-ray request form" 4541:58902). */
export function RequestXrayFields({
  form,
  disabled,
}: {
  form: UseFormReturn<RequestXrayValues>
  disabled: boolean
}) {
  const { control, register, formState, getValues, setValue } = form
  const { errors, isSubmitted } = formState
  const [exam, views] = useWatch({ control, name: ['exam', 'views'] })
  const areas = EXAM_AREAS[exam] ?? ALL_AREAS

  const chooseExam = (next: string) => {
    const nextAreas = EXAM_AREAS[next] ?? []
    if (nextAreas.includes(getValues('bodyPart'))) return
    // A type with one area needs no second choice; another area no longer fits.
    const only = nextAreas.length === 1 ? nextAreas[0]! : ''
    setValue('bodyPart', only, { shouldValidate: isSubmitted || !!only })
  }

  const picked = VIEWS.filter((v) => views.includes(v))
  const slot = 'Each view gets its own upload slot in radiology.'
  const helper = picked.length
    ? `${picked.length} ${picked.length === 1 ? 'view' : 'views'} selected: ${picked.join(' + ')}. ${slot}`
    : `Select one or more views. ${slot}`

  return (
    <>
      <div className="grid grid-cols-2 items-start gap-4">
        <Controller
          control={control}
          name="exam"
          render={({ field }) => (
            <Select
              label="X-ray type *"
              placeholder="Select X-ray type"
              helper="e.g. Wrist X-ray"
              options={toOptions(Object.keys(EXAM_AREAS))}
              value={field.value}
              onChange={(value) => {
                field.onChange(value)
                chooseExam(value)
              }}
              onBlur={field.onBlur}
              error={errors.exam?.message}
              disabled={disabled}
            />
          )}
        />
        <Controller
          control={control}
          name="bodyPart"
          render={({ field }) => (
            <Select
              label="Injury location *"
              placeholder="Select injured area"
              helper="e.g. Distal radius / wrist"
              options={toOptions(areas)}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={errors.bodyPart?.message}
              disabled={disabled}
            />
          )}
        />
      </div>
      <Controller
        control={control}
        name="side"
        render={({ field }) => (
          <OptionGroup label="Side *" role="radiogroup" error={errors.side?.message}>
            {SIDES.map((s) => (
              <OptionTile key={s.value} selected={field.value === s.value}>
                <RadioButton
                  name={field.name}
                  label={s.label}
                  checked={field.value === s.value}
                  onChange={() => field.onChange(s.value)}
                  disabled={disabled}
                />
              </OptionTile>
            ))}
          </OptionGroup>
        )}
      />
      <Controller
        control={control}
        name="views"
        render={({ field }) => (
          <OptionGroup
            label="Required views *"
            role="group"
            error={errors.views?.message}
            helper={helper}
          >
            {VIEWS.map((v) => {
              const checked = field.value.includes(v)
              return (
                <OptionTile key={v} selected={checked}>
                  <Checkbox
                    label={v}
                    checked={checked}
                    onChange={() =>
                      field.onChange(
                        checked ? field.value.filter((x) => x !== v) : [...field.value, v],
                      )
                    }
                    disabled={disabled}
                  />
                </OptionTile>
              )
            })}
          </OptionGroup>
        )}
      />
      <div className="grid grid-cols-2 items-start gap-4">
        <TextArea
          label="Notes for radiology"
          placeholder="Clinical context for the technician"
          helper="Optional"
          disabled={disabled}
          {...register('clinicalNote')}
        />
        <TextArea
          label="Patient positioning instructions"
          placeholder="e.g. wheelchair, limited movement"
          helper="Optional"
          disabled={disabled}
          {...register('positioningNote')}
        />
      </div>
    </>
  )
}
