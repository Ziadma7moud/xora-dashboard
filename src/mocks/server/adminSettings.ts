/** The admin's settings. */
import { db, useDb } from '@/store/db'
import type { SettingsUpdate } from '@/types/models'
import { logActivity } from './activity'
import { invalid, ok, route } from './router'

/** Allowed ranges of the security settings, as in the contract. */
const SECURITY_RANGES = {
  sessionTimeoutMinutes: [5, 720],
  lockoutThreshold: [3, 10],
  lockoutMinutes: [1, 1440],
  passwordExpiryDays: [0, 365],
} as const

export const adminSettingsRoutes = [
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
    for (const [field, [min, max]] of Object.entries(SECURITY_RANGES)) {
      const value = (input.security as Record<string, unknown> | undefined)?.[field]
      if (value === undefined) continue
      if (!Number.isInteger(value) || (value as number) < min || (value as number) > max) {
        throw invalid(`security.${field} must be from ${min} to ${max}`, {
          [`security.${field}`]: 'invalid',
        })
      }
    }
    const current = db().settings
    const editable = [
      'ai.autoStart',
      'ai.retries',
      'ai.escalateToAdmins',
      'security.sessionTimeoutMinutes',
      'security.lockoutThreshold',
      'security.lockoutMinutes',
      'security.passwordExpiryDays',
      'notifications.lockedAccountEmail',
      'notifications.dailySummary',
      'notifications.dailySummaryAt',
    ] as const
    const next = structuredClone(current)
    const changed: string[] = []
    for (const path of editable) {
      const [section, field] = path.split('.') as ['ai' | 'security' | 'notifications', string]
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
]
