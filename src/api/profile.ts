import type { User } from '@/types/models'
import { ApiError, request } from './client'

/** The contract lets staff change their name and phone only. */
export type ProfileInput = { name: string; phone: string }

/** PATCH /me */
export const updateProfile = (input: ProfileInput) => request<User>('PATCH', '/me', { body: input })

export type ChangePasswordInput = { currentPassword: string; newPassword: string }

/** Message the form puts under "Current password" when the server rejects it. */
export const WRONG_CURRENT_PASSWORD = 'The current password is incorrect.'

/** PATCH /me/password */
export async function changePassword(input: ChangePasswordInput): Promise<void> {
  try {
    await request('PATCH', '/me/password', { body: input })
  } catch (error) {
    if (error instanceof ApiError && error.fields?.currentPassword) {
      throw new ApiError(WRONG_CURRENT_PASSWORD, error.status, error)
    }
    throw error
  }
}
