import { passwordRules } from '@/features/auth/passwordRules'

/** The four reset-password rules plus "Different from your current password" (Figma 4027:8239). */
export function changePasswordRules(current: string) {
  return [
    ...passwordRules,
    {
      id: 'different',
      label: 'Different from your current password',
      test: (p: string) => p !== current,
    },
  ]
}
