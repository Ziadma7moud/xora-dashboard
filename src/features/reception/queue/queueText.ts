import type { QueueEntry, VisitWithPatient } from '@/api'
import { ageOf } from '@/lib/patientRecord'

/** "ER-2026-00418 · 35 years" — queue rows and the details panel. */
export const patientSummary = (visit: VisitWithPatient) =>
  `${visit.id} · ${ageOf(visit.patient.dateOfBirth)} years`

/** Overdue banner copy (Figma 2554:46854): "1 patient has passed the allowed waiting time". */
export function overdueText(overdue: QueueEntry[]): { title: string; body: string } {
  const names = overdue.map((v) => v.patient.name)
  const list =
    names.length === 1
      ? names[0]
      : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
  if (overdue.length === 1) {
    const object = overdue[0]!.patient.sex === 'Female' ? 'her' : 'his'
    return {
      title: '1 patient has passed the allowed waiting time',
      body: `${list} is overdue. Review ${object} visit in the list below.`,
    }
  }
  return {
    title: `${overdue.length} patients have passed the allowed waiting time`,
    body: `${list} are overdue. Review their visits in the list below.`,
  }
}
