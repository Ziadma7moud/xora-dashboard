import type { QueueEntry } from '@/api'
import { formatDuration } from '@/lib/timer'
import { visitTimer } from '@/lib/visit'
import { possessive } from './caseText'

const PRIORITY = { critical: 'Critical', urgent: 'Urgent', normal: 'Normal' }

const overdueEntries = (ready: QueueEntry[], now: number) =>
  ready.filter((v) => visitTimer(v, now)?.state === 'overdue')

const list = (names: string[]) =>
  names.length === 1 ? names[0]! : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`

export const overdueTitle = (count: number) =>
  count === 1
    ? '1 patient has passed the allowed waiting time'
    : `${count} patients have passed the allowed waiting time`

/** Dashboard alert: "Mona Said (Critical) is overdue by 04:12. Review her case now." */
export function dashboardOverdue(ready: QueueEntry[], now: number) {
  const overdue = overdueEntries(ready, now)
  const first = overdue[0]
  if (!first) return null
  const { name, gender } = first.patient
  const by = formatDuration((now - Date.parse(first.dueAt!)) / 1000)
  const body =
    overdue.length === 1
      ? `${name} (${PRIORITY[first.priority!]}) is overdue by ${by}. Review ${possessive(gender)} case now.`
      : `${list(overdue.map((v) => v.patient.name))} are overdue. Review their cases now.`
  return { first, title: overdueTitle(overdue.length), body }
}

/** Priority Queue banner: "Mona Said is overdue. Open her case first." */
export function queueOverdue(overdue: QueueEntry[]) {
  const names = list(overdue.map((v) => v.patient.name))
  const body =
    overdue.length === 1
      ? `${names} is overdue. Open ${possessive(overdue[0]!.patient.gender)} case first.`
      : `${names} are overdue. Open their cases first.`
  return { title: overdueTitle(overdue.length), body }
}
