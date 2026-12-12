import { z } from 'zod'
import type { MedicationRoute } from '@/types/domain'
import type { Prescription, PrescriptionInput } from '@/types/models'

export const ROUTES: { value: MedicationRoute; label: string }[] = [
  { value: 'oral', label: 'Oral' },
  { value: 'topical', label: 'Topical' },
  { value: 'iv', label: 'IV' },
  { value: 'im', label: 'IM' },
]
/** The contract takes free text for these three; Figma draws them as lists. */
export const DOSES = [
  '1 tablet',
  '2 tablets',
  '1 capsule',
  '2 capsules',
  '5 ml',
  '10 ml',
  '1 application',
]
export const FREQUENCIES = [
  'Every 6 hours',
  'Every 8 hours',
  'Every 12 hours',
  'Once daily',
  'As needed',
]
export const DURATIONS = ['3 days', '5 days', '7 days', '10 days', '14 days']

export type MedicationValues = {
  name: string
  dose: string
  route: MedicationRoute | ''
  frequency: string
  duration: string
}
export type PrescriptionValues = { medications: MedicationValues[]; instructions: string }

export const emptyMedication: MedicationValues = {
  name: '',
  dose: '',
  route: '',
  frequency: '',
  duration: '',
}

const isEmptyRow = (m: MedicationValues) => Object.values(m).every((value) => !value)

export const filledRows = (rows: MedicationValues[]) => rows.filter((m) => !isEmptyRow(m))

const FIELDS: [keyof MedicationValues, string][] = [
  ['name', 'Select a medication.'],
  ['dose', 'Select a dose.'],
  ['route', 'Select a route.'],
  ['frequency', 'Select a frequency.'],
  ['duration', 'Select a duration.'],
]

/** Empty rows are ignored, but at least one medication is needed. */
export const prescriptionSchema = z
  .object({
    medications: z.array(z.custom<MedicationValues>()),
    instructions: z.string(),
  })
  .superRefine(({ medications }, ctx) => {
    const none = filledRows(medications).length === 0
    medications.forEach((row, i) => {
      if (isEmptyRow(row) && !(none && i === 0)) return
      for (const [field, message] of FIELDS) {
        if (!row[field]) ctx.addIssue({ code: 'custom', path: ['medications', i, field], message })
      }
    })
  })

export const toPrescriptionValues = (p: Prescription | null): PrescriptionValues => ({
  medications: p?.medications.length
    ? p.medications.map(({ name, dose, route, frequency, duration }) => ({
        name,
        dose,
        route,
        frequency,
        duration,
      }))
    : [emptyMedication],
  instructions: p?.instructions ?? '',
})

export const toPrescriptionInput = (values: PrescriptionValues): PrescriptionInput => ({
  medications: filledRows(values.medications).map((m) => ({
    ...m,
    route: m.route as MedicationRoute,
  })),
  ...(values.instructions.trim() && { instructions: values.instructions.trim() }),
})

const PENICILLINS = /penicillin|amoxicillin|ampicillin|flucloxacillin|piperacillin|augmentin/i

/** "Amoxicillin-clavulanate 625 mg" → "Amoxicillin-clavulanate" */
export const drugName = (medication: string) => medication.replace(/\s+\d.*$/, '')

/**
 * The allergy a medication conflicts with ("penicillin"), or `null`. Checks the penicillin family
 * drawn in Figma and any drug named in the allergy text. It supports the doctor's own check and
 * does not replace it.
 */
export function allergyConflict(allergies: string | undefined, medication: string): string | null {
  if (!allergies || !medication) return null
  if (/penicillin/i.test(allergies) && PENICILLINS.test(medication)) return 'penicillin'
  const drug = drugName(medication).split(/[\s-]/)[0]!.toLowerCase()
  return drug.length > 3 && allergies.toLowerCase().includes(drug) ? drug : null
}
