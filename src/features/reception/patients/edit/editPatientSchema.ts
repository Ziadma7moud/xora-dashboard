import { z } from 'zod'
import type { PatientUpdate } from '@/api'
import { formatPhone, isValidPhone } from '@/lib/patientRecord'
import type { Patient } from '@/types/models'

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
  sex: z.enum(['Male', 'Female']),
  phone: z.string().refine(isValidPhone, 'Enter a valid phone number.'),
  emergencyName: z.string().trim().min(1, 'Emergency contact name is required.'),
  emergencyPhone: z
    .string()
    .trim()
    .min(1, 'Emergency contact phone is required.')
    .refine(isValidPhone, 'Enter a valid phone number.'),
})

export type EditPatientValues = z.infer<typeof editPatientSchema>

export function toFormValues(p: Patient): EditPatientValues {
  return {
    name: p.name,
    dateOfBirth: p.dateOfBirth,
    sex: p.sex,
    phone: p.phone,
    emergencyName: p.emergencyContact?.name ?? '',
    emergencyPhone: p.emergencyContact?.phone ?? '',
  }
}

export function toUpdate(v: EditPatientValues): PatientUpdate {
  return {
    name: v.name.trim().replace(/\s+/g, ' '),
    dateOfBirth: v.dateOfBirth,
    sex: v.sex,
    phone: formatPhone(v.phone),
    emergencyContact: { name: v.emergencyName.trim(), phone: formatPhone(v.emergencyPhone) },
  }
}
