import type { ComponentType } from 'react'
import type { QueueEntry } from '@/api'
import type { TimerState } from '@/types/domain'

/** What differs between the Receptionist and the Doctor Priority Queue (same layout and states). */
export type QueueVariant = {
  subtitle: string
  /** Copy of the overdue banner. */
  overdueText: (overdue: QueueEntry[]) => { title: string; body: string }
  readyNote: string
  awaitingNote: string
  timer: (visit: QueueEntry, now: number) => { state: TimerState; label: string } | null
  /** "Waiting time exceeded" text in the details panel. */
  exceededText: (visit: QueueEntry) => string
  /** Buttons at the bottom of the details panel. */
  Actions: ComponentType<{ visit: QueueEntry; patientId?: string }>
}
