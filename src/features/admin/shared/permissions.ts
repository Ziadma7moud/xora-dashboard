import type { Permission } from '@/types/models'

/** One row of the permission matrix (Figma "Permission row", 4050:26853). */
export type PermissionRow = { permission: Permission; label: string }

/** The matrix groups; every contract permission appears exactly once. */
export const PERMISSION_GROUPS: { title: string; rows: PermissionRow[] }[] = [
  {
    title: 'PATIENTS',
    rows: [
      { permission: 'patients.write', label: 'Register and edit patients' },
      { permission: 'patients.view', label: 'View patient details' },
    ],
  },
  {
    title: 'IMAGING',
    rows: [
      { permission: 'imaging.view', label: 'View imaging requests' },
      { permission: 'imaging.upload', label: 'Verify patient and upload X-rays' },
      { permission: 'analysis.view', label: 'View AI analysis status' },
    ],
  },
  {
    title: 'CLINICAL',
    rows: [
      { permission: 'clinical.view', label: 'View X-rays and AI results' },
      { permission: 'clinical.write', label: 'Record diagnosis, reports, prescriptions' },
    ],
  },
  {
    title: 'ADMINISTRATION',
    rows: [
      { permission: 'staff.manage', label: 'Manage staff accounts' },
      { permission: 'roles.manage', label: 'Manage roles and permissions' },
      { permission: 'activity.view', label: 'View system activity' },
      { permission: 'settings.manage', label: 'Manage system settings' },
    ],
  },
]

/** Permissions that open patient data. The back-end never gives them to the admin role. */
export const MEDICAL_PERMISSIONS: Permission[] = [
  'patients.write',
  'patients.view',
  'imaging.view',
  'imaging.upload',
  'analysis.view',
  'clinical.view',
  'clinical.write',
]

/**
 * The summary list on Staff Details, "Permissions from role: Doctor" (Figma 4048:25180). Each line
 * is on when the member holds the permission behind it.
 */
export const ROLE_SUMMARY: PermissionRow[] = [
  { permission: 'clinical.view', label: 'View priority queue and assigned cases' },
  { permission: 'analysis.view', label: 'Review X-rays and AI results' },
  { permission: 'clinical.write', label: 'Record diagnosis, reports and prescriptions' },
  { permission: 'clinical.write', label: 'Complete cases' },
  { permission: 'patients.write', label: 'Register patients' },
  { permission: 'imaging.upload', label: 'Upload X-rays' },
  { permission: 'staff.manage', label: 'Manage staff and settings' },
]
