import { z } from 'zod'
import { PREGNANCY_LABEL, SMOKING_LABEL } from '@/lib/patientRecord'
import type { BloodType, PregnancyStatus, Smoking } from '@/types/domain'
import type { MedicalHistoryInput, Patient } from '@/types/models'

const text = (max: number) => z.string().trim().max(max, `Use ${max} characters or fewer.`)

/** Everything is optional. The lengths are the contract's (`MedicalHistoryInput`). */
export const medicalHistorySchema = z.object({
  bloodType: z.string(),
  pregnancyStatus: z.string(),
  smoking: z.string(),
  currentMedications: text(500),
  pastSurgeries: text(500),
  familyHistory: text(500),
  address: text(200),
})
export type MedicalHistoryValues = z.infer<typeof medicalHistorySchema>

const BLOOD_TYPES: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

/** The empty choice clears the field again. */
const choices = (labels: Record<string, string>) => [
  { value: '', label: 'Not recorded' },
  ...Object.entries(labels).map(([value, label]) => ({ value, label })),
]
export const BLOOD_TYPE_OPTIONS = choices(Object.fromEntries(BLOOD_TYPES.map((t) => [t, t])))
export const PREGNANCY_OPTIONS = choices(PREGNANCY_LABEL)
export const SMOKING_OPTIONS = choices(SMOKING_LABEL)

export const toHistoryValues = (p: Patient): MedicalHistoryValues => ({
  bloodType: p.bloodType ?? '',
  pregnancyStatus: p.pregnancyStatus ?? '',
  smoking: p.smoking ?? '',
  currentMedications: p.currentMedications ?? '',
  pastSurgeries: p.pastSurgeries ?? '',
  familyHistory: p.familyHistory ?? '',
  address: p.address ?? '',
})

/** Only what changed, so a field another doctor just saved is not put back. */
export function toHistoryInput(
  values: MedicalHistoryValues,
  before: MedicalHistoryValues,
): MedicalHistoryInput {
  const changed = (Object.keys(values) as (keyof MedicalHistoryValues)[]).filter(
    (key) => values[key] !== before[key],
  )
  const input: MedicalHistoryInput = {}
  for (const key of changed) {
    if (key === 'bloodType') input.bloodType = (values.bloodType || null) as BloodType | null
    else if (key === 'pregnancyStatus') {
      input.pregnancyStatus = (values.pregnancyStatus || null) as PregnancyStatus | null
    } else if (key === 'smoking') input.smoking = (values.smoking || null) as Smoking | null
    else input[key] = values[key]
  }
  return input
}
