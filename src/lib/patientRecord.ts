import type { Patient } from '@/types/models'

/** Whole years between `dateOfBirth` (ISO `YYYY-MM-DD`) and now. */
export function ageOf(dateOfBirth: string, now = new Date()): number {
  const [y, m, d] = dateOfBirth.split('-').map(Number) as [number, number, number]
  let age = now.getFullYear() - y
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age -= 1
  return age
}

/** Labels of the details a receptionist still has to collect (Pending tasks, Record incomplete). */
export const MISSING = {
  phone: 'Contact number',
  emergencyContact: 'Emergency contact',
} as const

/** How each missing detail reads inside "Missing: …" (Figma 2533:26411). */
const MISSING_SENTENCE: Record<string, string> = {
  [MISSING.phone]: 'contact number',
  [MISSING.emergencyContact]: 'emergency contact name and phone',
}

/** Details missing from a record — recomputed by the API whenever a patient is saved. */
export function missingDetails(p: Pick<Patient, 'phone' | 'emergencyContact'>): string[] {
  const missing: string[] = []
  if (!p.phone.trim()) missing.push(MISSING.phone)
  if (!p.emergencyContact?.name.trim() || !p.emergencyContact.phone.trim()) {
    missing.push(MISSING.emergencyContact)
  }
  return missing
}

/** "emergency contact name and phone" — the text after "Missing: ". */
export function missingSentence(missing: string[]): string {
  return missing.map((m) => MISSING_SENTENCE[m] ?? m.toLowerCase()).join(', ')
}

/**
 * Egyptian mobile number, 11 digits starting with 01, spaces allowed ("010 1234 5678").
 * Figma masks stored numbers as "01X XXXX XXXX", so a masked `X` counts as a digit.
 */
export function isValidPhone(value: string): boolean {
  return /^01[\dX]{9}$/i.test(value.replace(/\s/g, ''))
}

/** "01012345678" → "010 1234 5678" (the format drawn in Figma). */
export function formatPhone(value: string): string {
  const compact = value.replace(/\s/g, '')
  return compact.replace(/^(\w{3})(\w{4})(\w{4})$/, '$1 $2 $3').toUpperCase()
}
