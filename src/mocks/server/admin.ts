/** Staff accounts, roles, activity log and settings — the admin's endpoints. */
import { isDemoMode } from '@/demo/demoMode'
import { db, useDb } from '@/store/db'
import type { Role, UserStatus } from '@/types/domain'
import type { Permission, SettingsUpdate, User, UserInput, UserUpdate } from '@/types/models'
import { newId } from '../ids'
import { MEDICAL_PERMISSIONS, ROLE_DEFINITIONS, ROLE_ORDER } from '../seed/admin'
import { logActivity } from './activity'
import {
  conflict,
  created,
  invalid,
  notFound,
  ok,
  paginate,
  requireFields,
  route,
} from './router'
import { toActivityLog, toNotification } from './views'

const PHONE = /^01[0-9]{9}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ROLES = ROLE_ORDER as string[]
const PERMISSIONS: Permission[] = [
  'patients.write',
  'patients.view',
  'imaging.view',
  'imaging.upload',
  'analysis.view',
  'clinical.view',
  'clinical.write',
  'staff.manage',
  'roles.manage',
  'activity.view',
  'settings.manage',
]

const findUser = (id: string) => {
  const user = db().users.find((u) => u.id === id)
  if (!user) throw notFound('Staff member')
  return user
}

function findDepartment(id: string) {
  const department = db()
    .users.map((u) => u.department)
    .find((d) => d?.id === id)
  if (!department) throw invalid('departmentId is not a department', { departmentId: 'invalid' })
  return department
}

const saveUser = (next: User) =>
  useDb.getState().update((d) => ({ users: d.users.map((u) => (u.id === next.id ? next : u)) }))

/** The system must never be left without someone who can manage it. */
function keepAnAdmin(user: User) {
  if (user.role !== 'admin' || user.status !== 'active') return
  if (!db().users.some((u) => u.role === 'admin' && u.status === 'active' && u.id !== user.id)) {
    throw conflict('This is the only active admin')
  }
}

/** A doctor who can no longer work gives their open cases back to the queue. */
function releaseCases(doctorId: string) {
  useDb.getState().update((d) => ({
    visits: d.visits.map((v) => {
      if (v.assignedDoctorId !== doctorId) return v
      if (v.status === 'called' || v.status === 'in_review') {
        return {
          ...v,
          assignedDoctorId: null,
          status: v.priority ? ('waiting_doctor' as const) : ('registered' as const),
        }
      }
      return v.status === 'waiting_xray' ? { ...v, assignedDoctorId: null } : v
    }),
  }))
}

function sendInvite(user: User) {
  const token = crypto.randomUUID()
  useDb.getState().update((d) => ({ inviteTokens: { ...d.inviteTokens, [token]: user.id } }))
  // No mail server: the link goes to the console.
  if (isDemoMode())
    console.info(`[mock mail] Invite link for ${user.email}: /accept-invite?token=${token}`)
}

function nextStaffId() {
  const numbers = db().users.map((u) => Number(u.staffId?.replace('STF-', '')) || 0)
  return `STF-${String(Math.max(0, ...numbers) + 1).padStart(4, '0')}`
}

const nameOf = (value: string, field = 'name') => {
  const trimmed = value.trim()
  if (!trimmed) throw invalid(`${field} is required`, { [field]: 'required' })
  return trimmed
}

function checkFields(input: Partial<UserInput & UserUpdate>) {
  if (input.phone !== undefined && !PHONE.test(input.phone)) {
    throw invalid('Phone number is not valid', { phone: 'invalid' })
  }
  if (input.role !== undefined && !ROLES.includes(input.role)) {
    throw invalid('role is not a staff role', { role: 'invalid' })
  }
  if (input.shift !== undefined && input.shift.length > 60) {
    throw invalid('shift is too long', { shift: 'too long' })
  }
}

const roleInfo = (key: Role) => {
  const def = ROLE_DEFINITIONS[key]
  const saved = db().roles.find((r) => r.key === key)
  return {
    key,
    name: def.name,
    description: def.description,
    staffCount: db().users.filter((u) => u.role === key).length,
    permissions: [...(saved?.permissions ?? def.defaults)],
    lockedPermissions: [...def.lockedPermissions],
  }
}

/** Permissions shown on a user come from their role. */
export const permissionsOf = (role: Role) => roleInfo(role).permissions

const SORTS: Record<string, (a: User, b: User) => number> = {
  name: (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }),
  '-name': (a, b) => b.name.localeCompare(a.name, 'en', { sensitivity: 'base' }),
  lastActiveAt: (a, b) => (a.lastActiveAt ?? '').localeCompare(b.lastActiveAt ?? ''),
  '-lastActiveAt': (a, b) => (b.lastActiveAt ?? '').localeCompare(a.lastActiveAt ?? ''),
}

const withPermissions = (user: User): User => ({ ...user, permissions: permissionsOf(user.role) })

export const adminRoutes = [
  route('GET', '/users', ['admin'], ({ query }) => {
    const q = String(query.search ?? '')
      .trim()
      .toLowerCase()
    const items = db()
      .users.filter(
        (u) =>
          (!q ||
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.phone?.includes(q)) &&
          (!query.role || u.role === query.role) &&
          (!query.status || u.status === query.status) &&
          (!query.departmentId || u.department?.id === query.departmentId),
      )
      .sort(SORTS[String(query.sort ?? 'name')] ?? SORTS.name!)
    return paginate(items.map(withPermissions), query)
  }),

  route('GET', '/users/{id}', ['admin'], ({ params }) => ok(withPermissions(findUser(params.id!)))),

  route('POST', '/users', ['admin'], ({ body, user }) => {
    const input = body as UserInput
    requireFields(input, ['name', 'email', 'role', 'departmentId'])
    checkFields(input)
    const email = input.email.trim().toLowerCase()
    if (!EMAIL.test(email)) throw invalid('email is not valid', { email: 'invalid' })
    const department = findDepartment(input.departmentId)
    if (db().users.some((u) => u.email.toLowerCase() === email)) {
      throw conflict('A staff member already uses this email')
    }
    const next: User = {
      id: newId(),
      staffId: nextStaffId(),
      name: nameOf(input.name),
      email,
      ...(input.phone ? { phone: input.phone } : {}),
      role: input.role,
      department,
      status: 'invited',
      shift: input.shift?.trim() ?? '',
      createdAt: new Date().toISOString(),
    }
    useDb.getState().update((d) => ({ users: [...d.users, next] }))
    sendInvite(next)
    logActivity(user, 'users', `Added staff member ${next.name} (${next.role})`)
    return created(withPermissions(next))
  }),

  route('PATCH', '/users/{id}', ['admin'], ({ params, body, user: admin }) => {
    const input = body as UserUpdate
    checkFields(input)
    const user = findUser(params.id!)
    const roleChanges = input.role !== undefined && input.role !== user.role
    if (roleChanges) {
      if (user.id === admin!.id) throw conflict('You cannot change your own role')
      keepAnAdmin(user)
    }
    const next: User = { ...user }
    if (roleChanges) next.role = input.role!
    if (input.name !== undefined) next.name = nameOf(input.name)
    if (input.phone !== undefined) next.phone = input.phone
    if (input.shift !== undefined) next.shift = input.shift.trim()
    if (input.departmentId !== undefined) next.department = findDepartment(input.departmentId)
    if (JSON.stringify(next) === JSON.stringify(user)) return ok(withPermissions(user))
    saveUser(next)
    if (roleChanges && user.role === 'doctor') releaseCases(user.id)
    logActivity(
      admin,
      'users',
      roleChanges
        ? `Changed the role of ${next.name} from ${user.role} to ${next.role}`
        : `Edited staff member ${next.name}`,
    )
    return ok(withPermissions(next))
  }),

  route('PATCH', '/users/{id}/status', ['admin'], ({ params, body, user: admin }) => {
    const { status } = body as { status: UserStatus }
    if (status !== 'active' && status !== 'inactive') {
      throw invalid('status must be active or inactive', { status: 'invalid' })
    }
    const user = findUser(params.id!)
    let next: User
    let action: string
    if (status === 'inactive') {
      if (user.status === 'inactive') return ok(withPermissions(user))
      if (user.id === admin!.id) throw conflict('You cannot deactivate your own account')
      keepAnAdmin(user)
      next = { ...user, status: 'inactive' }
      saveUser(next)
      releaseCases(user.id)
      action = `Deactivated the account of ${user.name}`
    } else if (!db().accounts.some((a) => a.userId === user.id)) {
      // Never set a password, so they cannot sign in yet: send the invite again.
      next = { ...user, status: 'invited' }
      saveUser(next)
      sendInvite(next)
      action = `Sent a new invite to ${user.name}`
    } else {
      if (user.status === 'active') return ok(withPermissions(user))
      next = { ...user, status: 'active' }
      saveUser(next)
      action = `Activated the account of ${user.name}`
    }
    logActivity(admin, 'users', action)
    return ok(withPermissions(next))
  }),

  route('GET', '/roles', ['admin'], () => ok(ROLE_ORDER.map(roleInfo))),

  route('PATCH', '/roles/{key}', ['admin'], ({ params, body, user: admin }) => {
    const key = params.key as Role
    if (!ROLES.includes(key)) throw notFound('Role')
    const { permissions } = body as { permissions?: Permission[] }
    if (!Array.isArray(permissions)) {
      throw invalid('permissions is required', { permissions: 'required' })
    }
    const wanted = PERMISSIONS.filter((p) => permissions.includes(p))
    const def = ROLE_DEFINITIONS[key]
    const removed = def.lockedPermissions.filter((p) => !wanted.includes(p))
    if (removed.length) {
      throw conflict(`These permissions are locked and cannot be removed: ${removed.join(', ')}`)
    }
    const medical = key === 'admin' ? wanted.filter((p) => MEDICAL_PERMISSIONS.includes(p)) : []
    if (medical.length) {
      throw conflict(`The admin cannot see patient data, so it cannot have: ${medical.join(', ')}`)
    }
    const before = roleInfo(key).permissions
    useDb.getState().update((d) => ({
      roles: d.roles.map((r) => (r.key === key ? { ...r, permissions: wanted } : r)),
    }))
    const changes = [
      ...wanted.filter((p) => !before.includes(p)).map((p) => `+${p}`),
      ...before.filter((p) => !wanted.includes(p)).map((p) => `-${p}`),
    ]
    if (changes.length) {
      logActivity(
        admin,
        'roles',
        `Changed the permissions of the ${def.name} role: ${changes.join(', ')}`,
      )
    }
    return ok(roleInfo(key))
  }),

  route('GET', '/departments', ['admin'], () => {
    const seen = new Map<string, { id: string; name: string }>()
    for (const { department } of db().users) {
      if (department) seen.set(department.id, department)
    }
    return ok([...seen.values()].sort((a, b) => a.name.localeCompare(b.name)))
  }),

  route('GET', '/activity-logs', ['admin'], ({ query }) => {
    const from = query.from ? Date.parse(String(query.from)) : null
    const to = query.to ? Date.parse(String(query.to)) : null
    const items = [...db().activityLogs]
      .filter(
        (l) =>
          (!query.userId || l.userId === query.userId) &&
          (!query.module || l.module === query.module) &&
          (!query.result || l.result === query.result) &&
          (from === null || Date.parse(l.at) >= from) &&
          (to === null || Date.parse(l.at) <= to),
      )
      .sort((a, b) => b.at.localeCompare(a.at))
    return paginate(items.map(toActivityLog), query)
  }),

  route('GET', '/settings', ['admin'], () => ok(db().settings)),

  route('PATCH', '/settings', ['admin'], ({ body, user: admin }) => {
    const input = body as SettingsUpdate
    const { retries } = input.ai ?? {}
    if (retries !== undefined && (!Number.isInteger(retries) || retries < 0 || retries > 5)) {
      throw invalid('ai.retries must be a whole number from 0 to 5', { 'ai.retries': 'invalid' })
    }
    const at = input.notifications?.dailySummaryAt
    if (at !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(at)) {
      throw invalid('notifications.dailySummaryAt must be a time like 07:00', {
        'notifications.dailySummaryAt': 'invalid',
      })
    }
    const current = db().settings
    const editable = [
      'ai.autoStart',
      'ai.retries',
      'ai.escalateToAdmins',
      'notifications.lockedAccountEmail',
      'notifications.dailySummary',
      'notifications.dailySummaryAt',
    ] as const
    const next = structuredClone(current)
    const changed: string[] = []
    for (const path of editable) {
      const [section, field] = path.split('.') as ['ai' | 'notifications', string]
      const value = (input[section] as Record<string, unknown> | undefined)?.[field]
      const target = next[section] as Record<string, unknown>
      if (value === undefined || value === target[field]) continue
      target[field] = value
      changed.push(path)
    }
    // Two-step sign-in was postponed by the team: it stays off, whatever is sent.
    useDb.getState().update(() => ({ settings: next }))
    if (changed.length) logActivity(admin, 'settings', `Changed settings: ${changed.join(', ')}`)
    return ok(next)
  }),

  route('GET', '/dashboard/admin', ['admin'], ({ user }) => {
    const count = (role: Role) => db().users.filter((u) => u.role === role).length
    return ok({
      alerts: db()
        .notifications.filter((n) => n.userId === user!.id && !n.read)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 5)
        .map(toNotification),
      staffByRole: Object.fromEntries(ROLE_ORDER.map((role) => [role, count(role)])),
      recentActivity: [...db().activityLogs]
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, 3)
        .map(toActivityLog),
    })
  }),
]

