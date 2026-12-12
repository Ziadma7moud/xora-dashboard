import { Circle, CircleAlert, CircleCheck } from 'lucide-react'
import { cn } from '@/lib/cn'
import { passwordRules, type PasswordRule } from './passwordRules'

type Props = {
  password: string
  /** False until the new-password field has been left once: every rule shows the neutral circle. */
  evaluated: boolean
  /** Defaults to the rules of the reset form. */
  rules?: readonly PasswordRule[]
}

/** "Password requirements" checklist under the reset form. */
export function PasswordRequirements({ password, evaluated, rules = passwordRules }: Props) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-gray-100 p-3">
      <p className="text-14-regular text-gray-700">Password requirements</p>
      <ul className="flex flex-col gap-2">
        {rules.map((rule) => {
          const state = !evaluated ? 'idle' : rule.test(password) ? 'met' : 'unmet'
          const Icon = state === 'met' ? CircleCheck : state === 'unmet' ? CircleAlert : Circle
          return (
            <li key={rule.id} className="flex items-center gap-2">
              <Icon
                className={cn(
                  'size-4 shrink-0',
                  state === 'met'
                    ? 'text-green-600'
                    : state === 'unmet'
                      ? 'text-error-500'
                      : 'text-gray-500',
                )}
                aria-hidden
              />
              <span
                className={cn(
                  'text-14-regular',
                  state === 'met'
                    ? 'text-gray-700'
                    : state === 'unmet'
                      ? 'text-error-500'
                      : 'text-gray-500',
                )}
              >
                {rule.label}
                {state !== 'idle' && (
                  <span className="sr-only">{state === 'met' ? ' (met)' : ' (not met)'}</span>
                )}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
