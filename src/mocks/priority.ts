import { MAX_WAIT_MINUTES, PRIORITY_THRESHOLDS } from '@/config/queue'
import type { Priority } from '@/types/domain'

/** The AI sets the priority from its suspicion percent; nobody else can. */
export function priorityFor(suspicion: number): Priority {
  if (suspicion >= PRIORITY_THRESHOLDS.critical) return 'critical'
  if (suspicion >= PRIORITY_THRESHOLDS.urgent) return 'urgent'
  return 'normal'
}

/** `dueAt` = AI result time + the maximum wait of the priority. */
export const dueAtFor = (priority: Priority, setAt: string) =>
  new Date(Date.parse(setAt) + MAX_WAIT_MINUTES[priority] * 60_000).toISOString()
