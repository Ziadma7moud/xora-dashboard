import type { Gender, PregnancyStatus, Smoking } from '@/types/domain'
import type { Patient } from '@/types/models'

/** Whole years between `dateOfBirth` (ISO `YYYY-MM-DD`) and now. */
export function ageOf(dateOfBirth: string, now = new Date()): number {
  const [y, m, d] = dateOfBirth.split('-').map(Number) as [number, number, number]
  let age = now.getFullYear() - y
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age -= 1
  return age
}

export const GENDER_LABEL: Record<Gender, string> = { female: 'Female', male: 'Male' }

/** Shown for an optional field that is empty. */
export const NOT_RECORDED = 'Not recorded'

export const PREGNANCY_LABEL: Record<PregnancyStatus, string> = {
  not_pregnant: 'Not pregnant (self-reported)',
  pregnant: 'Pregnant',
  possibly_pregnant: 'Possibly pregnant',
}

export const SMOKING_LABEL: Record<Smoking, string> = {
  non_smoker: 'Non-smoker',
  former_smoker: 'Former smoker',
  smoker: 'Smoker',
}

/** True when the record names an allergy; "No known allergies" and the like are none. */
export const hasAllergy = (allergies: string | undefined) =>
  !!allergies?.trim() && !/^(no|none|nil|n\/a)\b|^-*$/i.test(allergies.trim())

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

/** Details missing from a record that the API marks `isIncomplete`. */
export function missingDetails(p: Pick<Patient, 'phone' | 'emergencyContact'>): string[] {
  const missing: string[] = []
  if (!p.phone?.trim()) missing.push(MISSING.phone)
  if (!p.emergencyContact?.name.trim() || !p.emergencyContact.phone.trim()) {
    missing.push(MISSING.emergencyContact)
  }
  return missing
}

/** "emergency contact name and phone" — the text after "Missing: ". */
export function missingSentence(missing: string[]): string {
  return missing.map((m) => MISSING_SENTENCE[m] ?? m.toLowerCase()).join(', ')
}

/** The API takes digits only. */
export const compactPhone = (value: string) => value.replace(/\s/g, '')

/** Egyptian mobile number, 11 digits starting with 01, spaces allowed ("010 1234 5678"). */
export const isValidPhone = (value: string) => /^01\d{9}$/.test(compactPhone(value))

/** "01012345678" → "010 1234 5678" (the format drawn in Figma); "—" style fallbacks are the caller's. */
export function formatPhone(value: string | undefined): string {
  return compactPhone(value ?? '').replace(/^(\d{3})(\d{4})(\d{4})$/, '$1 $2 $3')
}
