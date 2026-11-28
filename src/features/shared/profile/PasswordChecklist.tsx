import { CircleCheck } from 'lucide-react'
import { cn } from '@/lib/cn'
import { changePasswordRules } from './changePasswordRules'
import { ProfileCard } from './ProfileCard'

/**
 * "Password requirements" card (Figma 4027:8239). Gray until a new password is typed,
 * then each rule turns green (met) or red (not met) as the user types.
 */
export function PasswordChecklist({ password, current }: { password: string; current: string }) {
  const evaluated = password !== ''
  return (
    <ProfileCard title="Password requirements" gap={3}>
      <ul className="flex flex-col gap-3">
        {changePasswordRules(current).map((rule) => {
          const met = rule.test(password)
          const tone = !evaluated ? 'text-gray-600' : met ? 'text-green-600' : 'text-error-500'
          return (
            <li key={rule.id} className={cn('flex items-center gap-2 text-14-regular', tone)}>
              <CircleCheck
                className={cn('size-5 shrink-0', !evaluated && 'text-gray-500')}
                strokeWidth={1.67}
                aria-hidden
              />
              {rule.label}
              {evaluated && <span className="sr-only">{met ? ' (met)' : ' (not met)'}</span>}
            </li>
          )
        })}
      </ul>
      <p className="text-12-regular text-gray-400">
        Changing your password signs you out on other devices.
      </p>
    </ProfileCard>
  )
}
