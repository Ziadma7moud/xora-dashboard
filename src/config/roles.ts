import type { Role } from '@/types/domain'

type RoleConfig = {
  /** Route prefix, e.g. "/doctor". */
  basePath: string
  /** Role name shown in the account menu. */
  label: string
  /** Job title under the name in the App Header (the contract has no separate title field). */
  jobTitle: string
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
    jobTitle: 'Receptionist',
    searchPlaceholder: 'Search patients',
    searchPath: '/reception/patients/search',
  },
  radiographer: {
    basePath: '/radiology',
    label: 'Radiology Technician',
    jobTitle: 'Radiology Technician',
    searchPlaceholder: 'Search requests, patients or visit ID',
    searchPath: '/radiology/requests',
  },
  doctor: {
    basePath: '/doctor',
    label: 'Doctor',
    jobTitle: 'Emergency Physician',
    searchPlaceholder: 'Search cases or patients',
    searchPath: '/doctor/cases',
  },
  admin: {
    basePath: '/admin',
    label: 'Admin',
    jobTitle: 'System Administrator',
    searchPlaceholder: 'Search staff, roles or activity',
    searchPath: '/admin/users',
  },
}

export const dashboardPath = (role: Role) => roles[role].basePath
