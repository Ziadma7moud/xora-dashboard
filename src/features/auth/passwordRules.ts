export type PasswordRule = { id: string; label: string; test: (p: string) => boolean }

/**
 * The rule for every new password, as the back-end checks it (the contract's `Password`), worded
 * as in Figma "Reset password" › Password requirements.
 */
export const passwordRules: readonly PasswordRule[] = [
  { id: 'length', label: 'At least 8 characters', test: (p) => [...p].length >= 8 },
  {
    id: 'case',
    label: 'Upper and lowercase letters',
    test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p),
  },
  { id: 'number', label: 'At least one number', test: (p) => /[0-9]/.test(p) },
  {
    id: 'symbol',
    label: 'At least one symbol (! @ # $)',
    test: (p) => /[^A-Za-z0-9\s]/.test(p),
  },
]

export const meetsPasswordRules = (password: string) => passwordRules.every((r) => r.test(password))
