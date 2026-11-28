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
