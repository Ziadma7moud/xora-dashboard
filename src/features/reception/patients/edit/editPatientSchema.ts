import { z } from 'zod'
import { compactPhone, formatPhone, isValidPhone } from '@/lib/patientRecord'
import type { Patient, PatientUpdate } from '@/types/models'

const today = () => new Date().toISOString().slice(0, 10)

/** Edit Patient validation — messages copied from Figma "Edit Patient / Validation errors". */
export const editPatientSchema = z.object({
  name: z
    .string()
    .trim()
    .refine(
      (v) => v.split(/\s+/).filter(Boolean).length >= 2,
      "Enter the patient's first and last name.",
    ),
  dateOfBirth: z
    .string()
    .refine((v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && v <= today(), 'Enter a valid date of birth.'),
  gender: z.enum(['male', 'female']),
  phone: z.string().refine(isValidPhone, 'Enter a valid phone number.'),
  emergencyName: z.string().trim().min(1, 'Emergency contact name is required.'),
  emergencyPhone: z
    .string()
    .trim()
    .min(1, 'Emergency contact phone is required.')
    .refine(isValidPhone, 'Enter a valid phone number.'),
  address: z.string().trim().max(200, 'Use 200 characters or fewer.'),
})

export type EditPatientValues = z.infer<typeof editPatientSchema>

export function toFormValues(p: Patient): EditPatientValues {
  return {
    name: p.fullName,
    dateOfBirth: p.dateOfBirth,
    gender: p.gender,
    phone: formatPhone(p.phone),
    emergencyName: p.emergencyContact?.name ?? '',
    emergencyPhone: formatPhone(p.emergencyContact?.phone),
    address: p.address ?? '',
  }
}

export function toUpdate(v: EditPatientValues): PatientUpdate {
  return {
    fullName: v.name.trim().replace(/\s+/g, ' '),
    dateOfBirth: v.dateOfBirth,
    gender: v.gender,
    phone: compactPhone(v.phone),
    emergencyContact: { name: v.emergencyName.trim(), phone: compactPhone(v.emergencyPhone) },
    // An empty text clears it.
    address: v.address.trim(),
  }
}
