import { z } from 'zod'
import { compactPhone, isValidPhone } from '@/lib/patientRecord'
import type { Gender } from '@/types/domain'
import type { PatientInput } from '@/types/models'

const today = () => new Date().toISOString().slice(0, 10)

/** Shown once under "Emergency contact name" when the contact is missing (Figma 2506:31282). */
export const CONTACT_REQUIRED = 'Emergency contact is required.'

/**
 * Register new patient validation — messages copied from Figma "Register patient / Validation errors"
 * (2506:31282). Name and date-of-birth format messages reuse the Edit Patient copy.
 */
export const registerPatientSchema = z.object({
  /** Egyptian national ID: 14 digits starting with the century digit (2 = 1900s, 3 = 2000s). */
  nationalId: z
    .string()
    .refine((v) => /^[23]\d{13}$/.test(v.replace(/\s/g, '')), 'Enter a valid national ID.'),
  name: z
    .string()
    .trim()
    .min(1, 'Full name is required.')
    .refine(
      (v) => v.split(/\s+/).filter(Boolean).length >= 2,
      "Enter the patient's first and last name.",
    ),
  dateOfBirth: z
    .string()
    .refine(
      (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && v >= '1900-01-01' && v <= today(),
      'Enter a valid date of birth.',
    ),
  // Kept as `string` (not narrowed) so the empty "Select" value is a valid form state.
  gender: z
    .string()
    .refine((v): boolean => v === 'male' || v === 'female', 'Select the patient’s gender.'),
  phone: z.string().refine(isValidPhone, 'Enter a valid phone number.'),
  emergencyName: z.string().trim().min(1, CONTACT_REQUIRED),
  emergencyPhone: z
    .string()
    .trim()
    .min(1, CONTACT_REQUIRED)
    .refine(isValidPhone, 'Enter a valid phone number.'),
  address: z.string().trim().max(200, 'Use 200 characters or fewer.'),
  allergies: z.string(),
  conditions: z.string(),
})

export type RegisterPatientValues = z.infer<typeof registerPatientSchema>

export const emptyRegisterValues: RegisterPatientValues = {
  nationalId: '',
  name: '',
  dateOfBirth: '',
  gender: '',
  phone: '',
  emergencyName: '',
  emergencyPhone: '',
  address: '',
  allergies: '',
  conditions: '',
}

export const compactNationalId = (v: string) => v.replace(/\s/g, '')

export function toNewPatient(v: RegisterPatientValues): PatientInput {
  return {
    nationalId: compactNationalId(v.nationalId),
    fullName: v.name.trim().replace(/\s+/g, ' '),
    dateOfBirth: v.dateOfBirth,
    gender: v.gender as Gender,
    phone: compactPhone(v.phone),
    emergencyContact: { name: v.emergencyName.trim(), phone: compactPhone(v.emergencyPhone) },
    address: v.address.trim() || undefined,
    allergies: v.allergies.trim() || undefined,
    medicalConditions: v.conditions.trim() || undefined,
  }
}
