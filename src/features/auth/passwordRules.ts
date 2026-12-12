export type PasswordRule = { id: string; label: string; test: (p: string) => boolean }

/**
 * What the back-end requires of a new staff member's password (the contract's `Password`:
 * 8 characters or more). Used by Accept invite.
 */
export const invitePasswordRules: readonly PasswordRule[] = [
  { id: 'length', label: 'At least 8 characters', test: (p) => [...p].length >= 8 },
]

/** Password policy shown in Figma "Reset password" › Password requirements. */
export const passwordRules = [
  { id: 'length', label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  {
    id: 'case',
    label: 'Upper and lowercase letters',
    test: (p: string) => /[a-z]/.test(p) && /[A-Z]/.test(p),
  },
  { id: 'number', label: 'At least one number', test: (p: string) => /\d/.test(p) },
  {
    id: 'symbol',
    label: 'At least one symbol (! @ # $)',
    test: (p: string) => /[^A-Za-z0-9\s]/.test(p),
  },
] as const

export const meetsPasswordRules = (password: string) => passwordRules.every((r) => r.test(password))
