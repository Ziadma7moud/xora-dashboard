import { MAX_WAIT_SECONDS } from '@/config/queue'
import { daysAgo, formatDate, formatDayTime, formatTime } from '@/lib/dates'
import { ageOf } from '@/lib/patientRecord'
import { getTimer } from '@/lib/timer'
import type { TimerState } from '@/types/domain'
import type { Patient, Visit } from '@/types/models'

/** "Today, 10:05" for today, otherwise "02 Oct 2026" (visit rows, Registered on). */
export const shortDate = (iso: string) =>
  daysAgo(iso) === 0 ? formatDayTime(iso) : formatDate(iso)

/** "21 Aug 1997" — `YYYY-MM-DD` read as a local date. */
export const birthDate = (dateOfBirth: string) => formatDate(`${dateOfBirth}T00:00:00`)

/** "PT-004191 · 29 years · Female" */
export const patientMeta = (p: Patient) => `${p.id} · ${ageOf(p.dateOfBirth)} years · ${p.sex}`

/** "Created today, 10:05" / "Created 12 Mar 2026, 11:20" (Visit details header). */
export function createdLabel(iso: string): string {
  const day = daysAgo(iso) === 0 ? 'today' : formatDate(iso)
  return `Created ${day}, ${formatTime(iso)}`
}

/** Pronouns for sentences such as "add her to the queue" / "so she is seen in order". */
export function pronouns(sex: Patient['sex']) {
  return sex === 'Female' ? { subject: 'she', object: 'her' } : { subject: 'he', object: 'him' }
}

/**
 * Waiting Timer for a visit with a priority: live while waiting, stopped once the doctor opened
 * the case ("Seen after 01:40") or closed it. `null` = no priority yet ("Timer set by system").
 */
export function visitTimer(visit: Visit, now: number): { state: TimerState; label: string } | null {
  if (!visit.priority) return null
  const arrived = new Date(visit.arrivedAt).getTime()
  const seenAt = visit.reviewStartedAt ?? visit.completedAt
  if (seenAt) {
    return getTimer(
      (new Date(seenAt).getTime() - arrived) / 1000,
      MAX_WAIT_SECONDS[visit.priority],
      true,
    )
  }
  return getTimer((now - arrived) / 1000, MAX_WAIT_SECONDS[visit.priority])
}
