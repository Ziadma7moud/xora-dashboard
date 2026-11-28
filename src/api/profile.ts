import { db } from '@/store/db'
import type { Staff, StaffProfile } from '@/types/models'
import { ApiError, mock } from './client'

export type ProfileInput = {
  name: string
  email: string
  phone: string
  language: StaffProfile['language']
}

/** PATCH /me — contact details only; role, department and shift are managed by the admin. */
export function updateProfile(userId: string, input: ProfileInput): Promise<Staff> {
  return mock(() => {
    const user = db().staff.find((s) => s.id === userId)
    if (!user) throw new ApiError('Session expired. Sign in again.', 401)
    const updated: Staff = {
      ...user,
      name: input.name,
      email: input.email,
      profile: {
        ...user.profile,
        phone: input.phone,
        language: input.language,
        updatedAt: new Date().toISOString(),
      },
    }
    db().update(({ staff }) => ({ staff: staff.map((s) => (s.id === userId ? updated : s)) }))
    return updated
  })
}

export type ChangePasswordInput = { currentPassword: string; newPassword: string }

/** Thrown when the current password is wrong (422), so the form can mark that field. */
export const WRONG_CURRENT_PASSWORD = 'The current password is incorrect.'

/** POST /me/password */
export function changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
  return mock(() => {
    const { accounts } = db()
    const account = accounts.find((a) => a.staffId === userId)
    if (!account) throw new ApiError('Session expired. Sign in again.', 401)
    if (account.password !== input.currentPassword) throw new ApiError(WRONG_CURRENT_PASSWORD, 422)
    const now = new Date().toISOString()
    db().update(({ accounts, staff }) => ({
      accounts: accounts.map((a) =>
        a.staffId === userId ? { ...a, password: input.newPassword } : a,
      ),
      staff: staff.map((s) =>
        s.id === userId ? { ...s, profile: { ...s.profile, passwordChangedAt: now } } : s,
      ),
    }))
  })
}
