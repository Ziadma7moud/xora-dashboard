import { isDemoMode } from '@/demo/demoMode'
import { db } from '@/store/db'
import type { Session, Staff } from '@/types/models'
import { ApiError, mock } from './client'

export type LoginInput = { email: string; password: string }

/** POST /auth/login */
export function login({ email, password }: LoginInput): Promise<{ session: Session; user: Staff }> {
  return mock(() => {
    const { accounts, staff } = db()
    const account = accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase())
    if (!account || account.password !== password) {
      throw new ApiError('Incorrect email or password.', 401)
    }
    const user = staff.find((s) => s.id === account.staffId)
    if (!user || user.status !== 'active') throw new ApiError('This account is not active.', 403)
    const lastLoginAt = new Date().toISOString()
    db().update(({ staff }) => ({
      staff: staff.map((s) =>
        s.id === user.id ? { ...s, profile: { ...s.profile, lastLoginAt } } : s,
      ),
    }))
    return { session: { userId: user.id, role: user.role }, user }
  })
}

/** POST /auth/logout */
export function logout(): Promise<void> {
  return mock(() => undefined)
}

/** GET /me */
export function getCurrentUser(userId: string): Promise<Staff> {
  return mock(() => {
    const user = db().staff.find((s) => s.id === userId)
    if (!user) throw new ApiError('Session expired. Sign in again.', 401)
    return user
  })
}

export type PasswordResetRequest = { email: string }

/**
 * POST /auth/forgot-password
 * Always resolves the same way whether or not the email is registered (no account enumeration).
 * The mock has no mail server, so in demo/dev the reset link is printed to the console.
 */
export function requestPasswordReset({ email }: PasswordResetRequest): Promise<void> {
  return mock(() => {
    const normalized = email.trim().toLowerCase()
    const account = db().accounts.find((a) => a.email.toLowerCase() === normalized)
    if (!account) return
    const token = crypto.randomUUID()
    db().update(({ resetTokens }) => ({ resetTokens: { ...resetTokens, [token]: account.email } }))
    if (isDemoMode())
      console.info(`[mock mail] Reset link for ${account.email}: /reset-password?token=${token}`)
  })
}

export type ResetPasswordInput = { token: string | null; password: string }

/**
 * POST /auth/reset-password
 * Demo mode also accepts a missing token (opening /reset-password directly) so the
 * screen can be shown without the mock e-mail; it then changes nothing.
 */
export function resetPassword({ token, password }: ResetPasswordInput): Promise<void> {
  return mock(() => {
    if (!token && isDemoMode()) return
    const email = token ? db().resetTokens[token] : undefined
    if (!email) throw new ApiError('This reset link is invalid or has expired.', 400)
    db().update(({ accounts, resetTokens }) => {
      const rest = { ...resetTokens }
      delete rest[token as string]
      return {
        accounts: accounts.map((a) => (a.email === email ? { ...a, password } : a)),
        resetTokens: rest,
      }
    })
  })
}
