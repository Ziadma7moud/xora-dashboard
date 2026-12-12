import { Circle, CircleCheck } from 'lucide-react'
import { cn } from '@/lib/cn'

export type StepState = 'done' | 'current' | 'todo'
export type CaseStep = { label: string; state: StepState; note: string }

const icon: Record<StepState, string> = {
  done: 'text-green-500',
  current: 'text-primary-500',
  todo: 'text-gray-200',
}
const text: Record<StepState, string> = {
  done: 'text-14-regular text-gray-700',
  current: 'text-14-semibold text-gray-800',
  todo: 'text-14-regular text-gray-400',
}

/**
 * Steps of a case with a time or note on the right. `checks` draws the check icon for every step,
 * as on Patient Priority Details (4040:17307); Case Details (4041:18319) uses empty circles.
 */
export function StepList({ steps, checks }: { steps: CaseStep[]; checks?: boolean }) {
  return (
    <ol className="flex flex-col gap-3">
      {steps.map((step) => {
        const Icon = checks || step.state === 'done' ? CircleCheck : Circle
        return (
          <li
            key={step.label}
            aria-current={step.state === 'current' ? 'step' : undefined}
            className="flex items-center justify-between gap-3"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Icon className={cn('size-5 shrink-0', icon[step.state])} aria-hidden />
              <span className={cn('truncate', text[step.state])}>{step.label}</span>
            </span>
            <span className="shrink-0 text-12-regular text-gray-400">{step.note}</span>
          </li>
        )
      })}
    </ol>
  )
}
