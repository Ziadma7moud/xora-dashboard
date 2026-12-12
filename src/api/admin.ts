import type { Role, UserStatus } from '@/types/domain'
import type {
  ActivityLog,
  AdminDashboard,
  Department,
  DepartmentOverview,
  Permission,
  RoleInfo,
  Settings,
  SettingsUpdate,
  Stats,
  User,
  UserInput,
  UserUpdate,
} from '@/types/models'
import { request, requestAll, requestFile, requestPage, type Page } from './client'
import { API_MODE } from './config'

export type StaffSort = 'name' | '-name' | 'lastActiveAt' | '-lastActiveAt'

export type StaffListParams = {
  search?: string
  role?: Role
  departmentId?: string
  status?: UserStatus
  sort?: StaffSort
  page?: number
  limit?: number
}

/** GET /dashboard/admin */
export const getAdminDashboard = () => request<AdminDashboard>('GET', '/dashboard/admin')

/** GET /users — one page of the staff list. */
export const getStaffPage = (params: StaffListParams): Promise<Page<User>> =>
  requestPage<User>('/users', { ...params })

/** GET /users — every account, for views that look a name or a role up. */
export const getAllStaff = () => requestAll<User>('/users', { sort: 'name' })

/** POST /users — the new account starts as `invited`. A 409 means the email is taken. */
export const createStaffMember = (input: UserInput) =>
  request<User>('POST', '/users', { body: input })

/** PATCH /users/{id} */
export const updateStaffMember = (id: string, input: UserUpdate) =>
  request<User>('PATCH', `/users/${id}`, { body: input })

/** PATCH /users/{id}/status — activate or deactivate. */
export const setStaffStatus = (id: string, status: 'active' | 'inactive') =>
  request<User>('PATCH', `/users/${id}/status`, { body: { status } })

/** POST /users/{id}/unlock */
export const unlockStaffMember = (id: string) => request<User>('POST', `/users/${id}/unlock`)

/** GET /roles */
export const getRoles = () => request<RoleInfo[]>('GET', '/roles')

/** PATCH /roles/{key} — a locked permission is refused with 409. */
export const updateRolePermissions = (key: Role, permissions: Permission[]) =>
  request<RoleInfo>('PATCH', `/roles/${key}`, { body: { permissions } })

/** GET /departments */
export const getDepartments = () => request<Department[]>('GET', '/departments')

/** GET /departments/overview */
export const getDepartmentOverview = () =>
  request<{ updatedAt: string; departments: DepartmentOverview[] }>('GET', '/departments/overview')

export type ActivityParams = {
  userId?: string
  module?: string
  result?: 'success' | 'failed'
  from?: string
  to?: string
  page?: number
  limit?: number
}

/** GET /activity-logs — newest first. */
export const getActivityPage = (params: ActivityParams): Promise<Page<ActivityLog>> =>
  requestPage<ActivityLog>('/activity-logs', { ...params })

/** GET /activity-logs — every line that matches, for the CSV export. */
export const getAllActivity = (params: Omit<ActivityParams, 'page' | 'limit'> = {}) =>
  requestAll<ActivityLog>('/activity-logs', { ...params })

/** GET /stats */
export const getStats = (weeks = 4, departmentId?: string) =>
  request<Stats>('GET', '/stats', { query: { weeks, departmentId } })

/** GET /stats/pdf — made by the back-end. The mock only has a plain text copy. */
export async function getStatsPdf(weeks: number, departmentId?: string): Promise<Blob> {
  if (API_MODE === 'http') return requestFile('/stats/pdf', { weeks, departmentId })
  const stats = await getStats(weeks, departmentId)
  const lines = ['Xora — Reports & Statistics (sample data)', JSON.stringify(stats, null, 2)]
  return new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
}

/** GET /settings */
export const getSettings = () => request<Settings>('GET', '/settings')

/** PATCH /settings */
export const updateSettings = (input: SettingsUpdate) =>
  request<Settings>('PATCH', '/settings', { body: input })
