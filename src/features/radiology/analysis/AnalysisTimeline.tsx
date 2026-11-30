import { CircleCheck } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { StepState, TimelineStep } from './analysisState'

/** Figma draws the same check-circle on every step; only the colors change. */
const LOOK: Record<StepState, { icon: string; text: string; sr: string }> = {
  done: { icon: 'text-green-500', text: 'text-14-regular text-gray-700', sr: '(done)' },
  current: { icon: 'text-primary-500', text: 'text-14-semibold text-gray-700', sr: '(current)' },
  failed: { icon: 'text-error-400', text: 'text-14-regular text-error-500', sr: '(failed)' },
  pending: { icon: 'text-gray-200', text: 'text-14-regular text-gray-400', sr: '(not yet)' },
}

/** "Analysis timeline" card under the AI status. */
export function AnalysisTimeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-gray-25 p-6">
      <h2 className="text-18-semibold text-gray-800">Analysis timeline</h2>
      <ol className="flex flex-col gap-3">
        {steps.map((step) => {
          const look = LOOK[step.state]
          return (
            <li key={step.label} className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2.5">
                <CircleCheck
                  className={cn('size-5 shrink-0', look.icon)}
                  strokeWidth={1.67}
                  aria-hidden
                />
                <span className={look.text}>
                  {step.label}
                  <span className="sr-only"> {look.sr}</span>
                </span>
              </span>
              <span className="shrink-0 text-12-regular text-gray-400">{step.time}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
