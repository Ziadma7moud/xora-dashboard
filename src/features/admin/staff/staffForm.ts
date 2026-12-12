import { z } from 'zod'
import { isValidPhone } from '@/lib/patientRecord'
import type { Role } from '@/types/domain'

/** The contract keeps `shift` as free text (max 60); the form offers the shifts drawn in Figma. */
export const SHIFTS = [
  'Morning · 08:00–16:00',
  'Day · 08:00–20:00',
  'Evening · 16:00–00:00',
  'Night · 00:00–08:00',
]

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Messages are the ones drawn in Figma "Add staff member / Validation errors" (4048:25556). */
export const staffSchema = z.object({
  name: z.string().trim().min(1, 'Enter the staff member’s full name.'),
  email: z.string().trim().regex(EMAIL, 'Enter a valid work email, e.g. name@xora-hospital.eg.'),
  phone: z.string().refine((v) => !v.trim() || isValidPhone(v), 'Enter an 11-digit mobile number.'),
  role: z.string().min(1, 'Choose a role.'),
  departmentId: z.string().min(1, 'Choose a department.'),
  shift: z.string(),
})
export type StaffFormValues = z.infer<typeof staffSchema>

/** Edit keeps the email as it is: the contract's `UserUpdate` has no email. */
export const editSchema = staffSchema.omit({ email: true })
export type EditFormValues = z.infer<typeof editSchema>

export const asRole = (value: string) => value as Role

export const fieldCount = (n: number) => `Fix ${n} field${n === 1 ? '' : 's'} to create the account`
