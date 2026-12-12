import { requestAll } from '@/api/client'
import type { StaffListParams } from '@/api'
import { downloadText, toCsv } from '@/lib/csv'
import { isoDay } from '@/lib/dates'
import type { User } from '@/types/models'
import { lastActiveText, roleLabel } from '../shared/adminText'

const STATUS_LABEL = { active: 'Active', inactive: 'Inactive', invited: 'Pending invite' }

/** "Export CSV": every staff member that matches the filters, not only the visible page. */
export async function exportStaffCsv(params: StaffListParams) {
  const { search, role, departmentId, status, sort } = params
  const staff = await requestAll<User>('/users', { search, role, departmentId, status, sort })
  const csv = toCsv(
    ['Name', 'Email', 'Phone', 'Role', 'Department', 'Status', 'Shift', 'Last active'],
    staff.map((u) => [
      u.name,
      u.email,
      u.phone ?? '',
      roleLabel(u.role),
      u.department?.name ?? '',
      u.lock ? 'Locked' : STATUS_LABEL[u.status],
      u.shift ?? '',
      lastActiveText(u.lastActiveAt),
    ]),
  )
  downloadText(`xora-staff-${isoDay()}.csv`, csv)
  return staff.length
}
