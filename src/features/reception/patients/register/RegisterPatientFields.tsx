import { Controller, type UseFormReturn } from 'react-hook-form'
import { DateInput, Select, TextArea, TextInput } from '@/components/ui'
import { cn } from '@/lib/cn'
import { FormCard } from '../shared/FormCard'
import { CONTACT_REQUIRED, type RegisterPatientValues } from './registerPatientSchema'

const genderOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
]

type RegisterPatientFieldsProps = {
  form: UseFormReturn<RegisterPatientValues>
  /** Overrides the national ID message, e.g. "This national ID is already registered." */
  nationalIdError?: string
  className?: string
}

/** The four cards of Register new patient (Figma 2491:30083 "Form columns"). */
export function RegisterPatientFields({
  form,
  nationalIdError,
  className,
}: RegisterPatientFieldsProps) {
  const {
    register,
    control,
    formState: { errors },
  } = form
  const today = new Date().toISOString().slice(0, 10)

  // A missing emergency contact is reported once, under the name (Figma 2506:31282); the phone
  // field then only turns red. Its own message appears when the name is filled in.
  const nameError = errors.emergencyName?.message
  const phoneError = errors.emergencyPhone?.message
  const phoneMessage = phoneError === CONTACT_REQUIRED && nameError ? undefined : phoneError

  return (
    <div className={cn('grid grid-cols-2 items-start gap-4', className)}>
      <div className="flex flex-col gap-3">
        <FormCard title="Identification">
          <TextInput
            label="National ID *"
            placeholder="Enter national ID"
            inputMode="numeric"
            maxLength={14}
            autoComplete="off"
            error={nationalIdError ?? errors.nationalId?.message}
            {...register('nationalId')}
          />
        </FormCard>
        <FormCard title="Personal details">
          <TextInput
            label="Full name *"
            placeholder="Enter full name"
            autoComplete="off"
            error={errors.name?.message}
            {...register('name')}
          />
          <div className="flex items-start gap-3">
            <Controller
              control={control}
              name="dateOfBirth"
              render={({ field }) => (
                <DateInput
                  label="Date of birth *"
                  display="numeric"
                  max={today}
                  error={errors.dateOfBirth?.message}
                  className="min-w-0 flex-1"
                  {...field}
                />
              )}
            />
            <Controller
              control={control}
              name="gender"
              render={({ field }) => (
                <Select
                  label="Gender *"
                  options={genderOptions}
                  error={errors.gender?.message}
                  className="min-w-0 flex-1"
                  {...field}
                />
              )}
            />
          </div>
          {/* Not in Figma. This column has room; a taller right column would push the buttons down. */}
          <TextInput
            label="Address"
            placeholder="Enter address"
            autoComplete="off"
            error={errors.address?.message}
            {...register('address')}
          />
        </FormCard>
      </div>

      <div className="flex flex-col gap-3">
        <FormCard title="Contact information">
          <TextInput
            label="Phone number *"
            type="tel"
            placeholder="Enter phone number"
            autoComplete="off"
            error={errors.phone?.message}
            {...register('phone')}
          />
          <div className="flex items-start gap-3">
            <TextInput
              label="Emergency contact name *"
              placeholder="Enter name"
              autoComplete="off"
              error={nameError}
              className="min-w-0 flex-1"
              {...register('emergencyName')}
            />
            <TextInput
              label="Emergency contact phone *"
              type="tel"
              placeholder="Enter phone number"
              autoComplete="off"
              error={phoneMessage}
              invalid={!!phoneError}
              className="min-w-0 flex-1"
              {...register('emergencyPhone')}
            />
          </div>
        </FormCard>
        <FormCard title="Medical information">
          <TextArea
            label="Allergies"
            placeholder="List any known allergies"
            {...register('allergies')}
          />
          <TextArea
            label="Existing medical conditions"
            placeholder="List any existing conditions"
            {...register('conditions')}
          />
        </FormCard>
      </div>
    </div>
  )
}
