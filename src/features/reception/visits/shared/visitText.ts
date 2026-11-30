import { daysAgo, formatDate, formatDayTime, formatTime } from '@/lib/dates'
import { GENDER_LABEL } from '@/lib/patientRecord'
import type { Gender } from '@/types/domain'
import type { PatientSummary } from '@/types/models'

/** "Today, 10:05" for today, otherwise "02 Oct 2026" (visit rows, Registered on). */
export const shortDate = (iso: string) =>
  daysAgo(iso) === 0 ? formatDayTime(iso) : formatDate(iso)

/** "21 Aug 1997" — `YYYY-MM-DD` read as a local date. */
export const birthDate = (dateOfBirth: string) => formatDate(`${dateOfBirth}T00:00:00`)

/** "PT-004191 · 29 years · Female" */
export const patientMeta = (p: PatientSummary) =>
  `${p.patientCode} · ${p.age} years · ${GENDER_LABEL[p.gender]}`

/** "Created today, 10:05" / "Created 12 Mar 2026, 11:20" (Visit details header). */
export function createdLabel(iso: string): string {
  const day = daysAgo(iso) === 0 ? 'today' : formatDate(iso)
  return `Created ${day}, ${formatTime(iso)}`
}

/** Pronouns for sentences such as "add her to the queue" / "so she is seen in order". */
export function pronouns(gender: Gender) {
  return gender === 'female' ? { subject: 'she', object: 'her' } : { subject: 'he', object: 'him' }
}
