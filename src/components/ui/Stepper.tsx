import { Check } from 'lucide-react'
import { Fragment } from 'react'
import { cn } from '@/lib/cn'

type StepperProps = {
  steps: string[]
  /** 1-based index of the current step. */
  current: number
  className?: string
}

/** Horizontal progress stepper (Figma "Stepper": Patient → Visit details → Review & confirm). */
export function Stepper({ steps, current, className }: StepperProps) {
  return (
    <ol className={cn('flex items-center gap-3', className)}>
      {steps.map((label, index) => {
        const step = index + 1
        const done = step < current
        const active = step === current
        return (
          <Fragment key={label}>
            {index > 0 && (
              <li
                aria-hidden
                className={cn(
                  'h-0.5 min-w-px flex-1',
                  step <= current ? 'bg-primary-500' : 'bg-gray-100',
                )}
              />
            )}
            <li
              className="flex shrink-0 items-center gap-3"
              aria-current={active ? 'step' : undefined}
            >
              <span
                className={cn(
                  'flex size-7 items-center justify-center rounded-full text-14-semibold',
                  done || active
                    ? 'bg-primary-500 text-primary-25'
                    : 'border-[1.5px] border-gray-200 bg-gray-25 text-gray-500',
                )}
              >
                {done ? <Check className="size-3.5" aria-label="Completed" /> : step}
              </span>
              <span
                className={cn(
                  'whitespace-nowrap',
                  active
                    ? 'text-14-semibold text-gray-800'
                    : done
                      ? 'text-14-medium text-gray-700'
                      : 'text-14-medium text-gray-500',
                )}
              >
                {label}
              </span>
            </li>
          </Fragment>
        )
      })}
    </ol>
  )
}
