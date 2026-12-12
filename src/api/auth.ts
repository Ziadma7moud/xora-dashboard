import type { LoginResponse, User } from '@/types/models'
import { request } from './client'

export type LoginInput = { email: string; password: string }

/** POST /auth/login */
export const login = ({ email, password }: LoginInput) =>
  request<LoginResponse>('POST', '/auth/login', { body: { email: email.trim(), password } })

/** POST /auth/logout */
export const logout = () => request('POST', '/auth/logout')

/** GET /me */
export const getCurrentUser = () => request<User>('GET', '/me')

export type PasswordResetRequest = { email: string }

/** POST /auth/forgot-password — always 200, so it never reveals whether the email exists. */
export const requestPasswordReset = ({ email }: PasswordResetRequest) =>
  request('POST', '/auth/forgot-password', { body: { email: email.trim() } })

export type AcceptInviteInput = { token: string; password: string }

/** POST /auth/accept-invite — the page sends the person to login, so the session is not kept. */
export const acceptInvite = ({ token, password }: AcceptInviteInput) =>
  request<LoginResponse>('POST', '/auth/accept-invite', {
    body: { inviteToken: token, password },
  })

export type ResetPasswordInput = { token: string | null; password: string }

/** POST /auth/reset-password */
export const resetPassword = ({ token, password }: ResetPasswordInput) =>
  request('POST', '/auth/reset-password', {
    body: { resetToken: token ?? '', newPassword: password },
  })
