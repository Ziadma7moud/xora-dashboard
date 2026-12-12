import { getAllStaff, type ActivityParams, getAllActivity } from '@/api'
import { downloadText, toCsv } from '@/lib/csv'
import { formatDate, formatTime } from '@/lib/dates'
import { activityRoleLabel } from '../shared/adminText'
import { moduleLabel } from './activityText'

/** "Export log": every line that matches the filters and the search, as a CSV file. */
export async function exportActivity(filters: ActivityParams, search: string, day: string) {
  const [logs, staff] = await Promise.all([getAllActivity(filters), getAllStaff()])
  const text = search.toLowerCase()
  const rows = logs
    .filter((l) => !text || `${l.user?.name ?? 'System'} ${l.action}`.toLowerCase().includes(text))
    .map((l) => {
      const role = staff.find((u) => u.id === l.user?.id)?.role
      return [
        `${formatDate(l.at)} ${formatTime(l.at)}`,
        l.user?.name ?? 'System',
        l.user ? (role ? activityRoleLabel(role) : '') : 'Automated',
        l.action,
        moduleLabel(l.module),
        l.result === 'success' ? 'Success' : 'Failed',
      ]
    })
  downloadText(
    `xora-activity-${day}.csv`,
    toCsv(['Time', 'User', 'Role', 'Action', 'Module', 'Result'], rows),
  )
}
