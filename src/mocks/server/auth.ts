/** Auth, own profile and own notifications. The staff list is in `admin.ts`. */
import { isDemoMode } from '@/demo/demoMode'
import { meetsPasswordRules } from '@/features/auth/passwordRules'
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
import { logActivity } from './activity'
import { clearFailures, countFailedLogin, lockOf, releaseExpiredLocks } from './lockout'
import { toNotification } from './views'

const PHONE = /^01[0-9]{9}$/

const saveUser = (next: User) =>
  useDb.getState().update((d) => ({ users: d.users.map((u) => (u.id === next.id ? next : u)) }))

/** The contract's password rule, answered as the back-end does. */
function requireStrong(password: string | undefined, field: 'password' | 'newPassword') {
  if (password && meetsPasswordRules(password)) return
  throw invalid(
    'Use at least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol',
    { [field]: 'is too weak' },
  )
}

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
    releaseExpiredLocks()
    const { accounts, users } = db()
    const account = accounts.find((a) => a.email.toLowerCase() === input.email.trim().toLowerCase())
    const owner = users.find((u) => u.id === account?.userId)
    const locked = !!owner && !!lockOf(owner.id)
    if (!account || account.password !== input.password || locked) {
      logActivity(owner ?? null, 'auth', 'Failed sign-in', 'failed')
      if (owner?.status === 'active' && !locked) countFailedLogin(owner)
      throw new HttpError('UNAUTHORIZED', 'Invalid email or password')
    }
    const user = users.find((u) => u.id === account.userId)
    if (!user || user.status !== 'active') {
      throw new HttpError('FORBIDDEN', 'This account is not active')
    }
    clearFailures(user.id)
    const next = { ...user, lastActiveAt: new Date().toISOString() }
    saveUser(next)
    logActivity(user, 'auth', 'Signed in')
    return ok({ token: tokenFor(user.id), user: next })
  }),

  route('POST', '/auth/logout', ALL_STAFF, ({ user }) => {
    logActivity(user, 'auth', 'Signed out')
    return noContent()
  }),

  // A new staff member sets a password from the invite link and is signed in.
  route('POST', '/auth/accept-invite', 'public', ({ body }) => {
    const { inviteToken, password } = body as { inviteToken: string; password: string }
    const userId = db().inviteTokens[inviteToken]
    const user = db().users.find((u) => u.id === userId)
    if (!user)
      throw invalid('This invite link is invalid or has expired.', { inviteToken: 'invalid' })
    requireStrong(password, 'password')
    const now = new Date().toISOString()
    const next = { ...user, status: 'active' as const, lastActiveAt: now, passwordChangedAt: now }
    useDb.getState().update((d) => {
      const rest = { ...d.inviteTokens }
      delete rest[inviteToken]
      return {
        users: d.users.map((u) => (u.id === next.id ? next : u)),
        accounts: [...d.accounts, { userId: next.id, email: next.email, password }],
        inviteTokens: rest,
      }
    })
    logActivity(next, 'auth', 'Accepted the invite and signed in')
    return ok({ token: tokenFor(next.id), user: next })
  }),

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
    requireStrong(newPassword, 'newPassword')
    if (db().accounts.some((a) => a.email === email && a.password === newPassword)) {
      throw invalid('Choose a different password from your current one', {
        newPassword: 'is unchanged',
      })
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
    requireStrong(newPassword, 'newPassword')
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
]
