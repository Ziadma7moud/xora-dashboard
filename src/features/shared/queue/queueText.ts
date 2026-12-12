import type { QueueEntry } from '@/api'

/** "ER-2026-00418 · 35 years" — queue rows and the details panel. */
export const patientSummary = (visit: QueueEntry) =>
  `${visit.visitCode} · ${visit.patient.age} years`
