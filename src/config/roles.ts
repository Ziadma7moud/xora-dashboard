import type { Role } from '@/types/domain'

type RoleConfig = {
  /** Route prefix, e.g. "/doctor". */
  basePath: string
  /** Role name shown in the account menu. */
  label: string
  /** Header search placeholder (Figma App Header on each role's dashboard). */
  searchPlaceholder: string
  /** Page the header search opens (Figma prototype: header field → full search page). */
  searchPath?: string
}

/** Per-role shell settings, taken from the four Figma dashboards. */
export const roles: Record<Role, RoleConfig> = {
  receptionist: {
    basePath: '/reception',
    label: 'Receptionist',
    searchPlaceholder: 'Search patients',
    searchPath: '/reception/patients/search',
  },
  radiology: {
    basePath: '/radiology',
    label: 'Radiology Technician',
    searchPlaceholder: 'Search requests, patients or visit ID',
    searchPath: '/radiology/requests',
  },
  doctor: { basePath: '/doctor', label: 'Doctor', searchPlaceholder: 'Search cases or patients' },
  admin: {
    basePath: '/admin',
    label: 'Admin',
    searchPlaceholder: 'Search staff, roles or activity',
  },
}

export const dashboardPath = (role: Role) => roles[role].basePath
