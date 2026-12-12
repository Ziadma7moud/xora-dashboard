import type { Settings } from '@/types/models'

/** The security rules the admin may change. The attempts are text while being typed. */
export type SecurityDraft = {
  sessionTimeoutMinutes: number
  lockoutThreshold: string
  lockoutMinutes: number
  passwordExpiryDays: number
}

export const securityOf = (s: Settings): SecurityDraft => ({
  sessionTimeoutMinutes: s.security?.sessionTimeoutMinutes ?? 30,
  lockoutThreshold: String(s.security?.lockoutThreshold ?? 5),
  lockoutMinutes: s.security?.lockoutMinutes ?? 15,
  passwordExpiryDays: s.security?.passwordExpiryDays ?? 90,
})

/** Figma "Validation error" 4053:29765. */
export function thresholdError(value: string): string | undefined {
  const n = Number(value)
  return value !== '' && Number.isInteger(n) && n >= 3 && n <= 10
    ? undefined
    : 'Enter a number from 3 to 10.'
}
