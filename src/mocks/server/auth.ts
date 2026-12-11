/** Auth, own profile, own notifications and the staff list. */
import { isDemoMode } from '@/demo/demoMode'
import { db, useDb } from '@/store/db'
import type { User } from '@/types/models'
import {
  ALL_STAFF,
  HttpError,
  invalid,
  noContent,
  notFound,
  ok,
  paginate,
  requireFields,
  route,
  tokenFor,
} from './router'
import { toNotification } from './views'

const PHONE = /^01[0-9]{9}$/

const saveUser = (next: User) =>
  useDb.getState().update((d) => ({ users: d.users.map((u) => (u.id === next.id ? next : u)) }))

function setPassword(match: (email: string, userId: string) => boolean, password: string) {
  useDb.getState().update((d) => {
    const changed = d.accounts.filter((a) => match(a.email, a.userId)).map((a) => a.userId)
    const passwordChangedAt = new Date().toISOString()
    return {
      accounts: d.accounts.map((a) => (match(a.email, a.userId) ? { ...a, password } : a)),
      users: d.users.map((u) => (changed.includes(u.id) ? { ...u, passwordChangedAt } : u)),
    }
  })
}

const ownNotifications = (userId: string) =>
  db()
    .notifications.filter((n) => n.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

function markRead(match: (id: string, userId: string) => boolean) {
  useDb.getState().update((d) => ({
    notifications: d.notifications.map((n) => (match(n.id, n.userId) ? { ...n, read: true } : n)),
  }))
}

export const authRoutes = [
  route('POST', '/auth/login', 'public', ({ body }) => {
    const input = body as { email: string; password: string }
    requireFields(input, ['email', 'password'])
    const { accounts, users } = db()
    const account = accounts.find((a) => a.email.toLowerCase() === input.email.trim().toLowerCase())
    if (!account || account.password !== input.password) {
      throw new HttpError('UNAUTHORIZED', 'Invalid email or password')
    }
    const user = users.find((u) => u.id === account.userId)
    if (!user || user.status !== 'active') {
      throw new HttpError('FORBIDDEN', 'This account is not active')
    }
    const next = { ...user, lastActiveAt: new Date().toISOString() }
    saveUser(next)
    return ok({ token: tokenFor(user.id), user: next })
  }),

  route('POST', '/auth/logout', ALL_STAFF, () => noContent()),

  // Always 200, so nobody learns which emails exist. No mail server: the link goes to the console.
  route('POST', '/auth/forgot-password', 'public', ({ body }) => {
    const email = (body as { email: string }).email?.trim().toLowerCase()
    const account = db().accounts.find((a) => a.email.toLowerCase() === email)
    if (!account) return ok()
    const token = crypto.randomUUID()
    db().update(({ resetTokens }) => ({ resetTokens: { ...resetTokens, [token]: account.email } }))
    if (isDemoMode())
      console.info(`[mock mail] Reset link for ${account.email}: /reset-password?token=${token}`)
    return ok()
  }),

  // Demo mode accepts an empty token (opening /reset-password directly); it changes nothing.
  route('POST', '/auth/reset-password', 'public', ({ body }) => {
    const { resetToken, newPassword } = body as { resetToken: string; newPassword: string }
    if (!resetToken && isDemoMode()) return ok()
    const email = db().resetTokens[resetToken]
    if (!email) {
      throw invalid('This reset link is invalid or has expired.', { resetToken: 'invalid' })
    }
    setPassword((e) => e === email, newPassword)
    db().update(({ resetTokens }) => {
      const rest = { ...resetTokens }
      delete rest[resetToken]
      return { resetTokens: rest }
    })
    return ok()
  }),

  route('GET', '/me', ALL_STAFF, ({ user }) => ok(user)),

  route('PATCH', '/me', ALL_STAFF, ({ user, body }) => {
    const { name, phone } = body as { name?: string; phone?: string }
    if (phone !== undefined && !PHONE.test(phone)) {
      throw invalid('Phone number is not valid', { phone: 'invalid' })
    }
    const next = { ...user!, name: name?.trim() || user!.name, phone: phone ?? user!.phone }
    saveUser(next)
    return ok(next)
  }),

  route('PATCH', '/me/password', ALL_STAFF, ({ user, body }) => {
    const { currentPassword, newPassword } = body as {
      currentPassword: string
      newPassword: string
    }
    const account = db().accounts.find((a) => a.userId === user!.id)
    if (account?.password !== currentPassword) {
      throw invalid('The current password is incorrect.', { currentPassword: 'incorrect' })
    }
    if (!newPassword || newPassword.length < 8) {
      throw invalid('The new password is too short.', { newPassword: 'too short' })
    }
    setPassword((_, userId) => userId === user!.id, newPassword)
    return ok()
  }),

  route('GET', '/notifications', ALL_STAFF, ({ user, query }) => {
    const unreadOnly = String(query.unread) === 'true'
    const items = ownNotifications(user!.id).filter((n) => !unreadOnly || !n.read)
    return paginate(items.map(toNotification), query)
  }),

  route('PATCH', '/notifications/read-all', ALL_STAFF, ({ user }) => {
    markRead((_, userId) => userId === user!.id)
    return ok()
  }),

  route('PATCH', '/notifications/{id}/read', ALL_STAFF, ({ user, params }) => {
    if (!ownNotifications(user!.id).some((n) => n.id === params.id)) {
      throw notFound('Notification')
    }
    markRead((id) => id === params.id)
    return ok()
  }),

  route('GET', '/users', ['admin'], ({ query }) => {
    const q = String(query.search ?? '')
      .trim()
      .toLowerCase()
    const items = db()
      .users.filter(
        (u) =>
          (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) &&
          (!query.role || u.role === query.role) &&
          (!query.status || u.status === query.status),
      )
      .sort((a, b) => a.name.localeCompare(b.name))
    return paginate(items, query)
  }),

  route('GET', '/users/{id}', ['admin'], ({ params }) => {
    const user = db().users.find((u) => u.id === params.id)
    if (!user) throw notFound('Staff member')
    return ok(user)
  }),
]
