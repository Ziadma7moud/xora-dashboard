import { roles } from '@/config/roles'
import { daysAgo, formatDate, formatTime } from '@/lib/dates'
import type { Role } from '@/types/domain'
import type { User } from '@/types/models'

export const adminPaths = {
  dashboard: '/admin',
  users: '/admin/users',
  newUser: '/admin/users/new',
  roles: '/admin/roles',
  departments: '/admin/departments',
  activity: '/admin/activity',
  reports: '/admin/reports',
  settings: '/admin/settings',
}

export const userPath = (id: string) => `${adminPaths.users}/${id}`
export const editUserPath = (id: string) => `${adminPaths.users}/${id}/edit`

/** "Doctor", "Receptionist", "Radiology Technician", "Admin". */
export const roleLabel = (role: Role) => roles[role].label

/** Under a name in the activity log Figma writes the admin's job title, the other roles by name. */
export const activityRoleLabel = (role: Role) =>
  role === 'admin' ? 'System Administrator' : roleLabel(role)

/** Role names in the plural, as on "Staff by role" (Figma 4045:23446). */
export const rolePlural: Record<Role, string> = {
  doctor: 'Doctors',
  receptionist: 'Receptionists',
  radiographer: 'Radiology technicians',
  admin: 'Admins',
}

/** The order roles are listed in, everywhere. */
export const ROLE_ORDER: Role[] = ['doctor', 'receptionist', 'radiographer', 'admin']

/** Seen in the last two minutes counts as "Now". */
const NOW_MS = 2 * 60_000

/** "Now" / "Today, 09:12" / "Yesterday" / "02 Oct 2026" / "—" (Figma Staff Row, "Last active"). */
export function lastActiveText(iso: string | undefined, now = Date.now()): string {
  if (!iso) return '—'
  if (Math.abs(now - Date.parse(iso)) < NOW_MS) return 'Now'
  const days = daysAgo(iso, new Date(now))
  if (days === 0) return `Today, ${formatTime(iso)}`
  if (days === 1) return 'Yesterday'
  return formatDate(iso)
}

/** Table and card figure for a name: "Dr. Karim Adel" → "KA" is made by `Avatar`. */
export const departmentName = (user: Pick<User, 'department'>) => user.department?.name ?? '—'
