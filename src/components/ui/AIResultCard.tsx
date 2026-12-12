import { Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import type { BadgeStatus } from '@/types/domain'
import { Button } from './Button'
import { FractureSuspicionIndicator } from './FractureSuspicionIndicator'
import { StatusBadge } from './StatusBadge'

export type AIResultState =
  | 'waiting'
  | 'processing'
  | 'completed'
  | 'doctor-review'
  | 'failed'
  | 'escalation'
  | 'escalated'
  | 'missing'

const badge: Record<AIResultState, BadgeStatus> = {
  waiting: 'imaging-pending',
  processing: 'ai-processing',
  completed: 'ai-completed',
  'doctor-review': 'ai-completed',
  failed: 'ai-failed',
  escalation: 'ai-failed',
  escalated: 'ai-failed',
  missing: 'missing-information',
}

const messages: Partial<Record<AIResultState, string>> = {
  waiting: 'Analysis starts automatically after the X-ray is uploaded.',
  failed: 'The analysis could not be completed. Your image is saved. You can retry the analysis.',
  escalation:
    'Retrying did not fix the problem. Escalate to the system administrator so the analysis can be run.',
  escalated:
    'This case was escalated to the system administrator. Your image is saved. You will be notified when the analysis can be run again.',
  missing:
    'No analysis result was found for this image. Request the analysis again or contact radiology.',
}

type AIResultCardProps = {
  state: AIResultState
  /** Suspicion percent for completed states. */
  percent?: number
  /** Progress 0–100 while processing. */
  progress?: number
  /** Doctor's own assessment (Available for doctor review). */
  doctorAssessment?: string
  sample?: boolean
  /** `false` when the AI marked no area: the line about the bounding box is left out. */
  hasBox?: boolean
  /** Replaces the state's text (the pages word it for their images). */
  message?: string
  /** Replaces the state's buttons. */
  actions?: ReactNode
  /** The action being saved: its button spins and the other one waits. */
  pending?: 'retry' | 'escalate'
  onRetry?: () => void
  onEscalate?: () => void
  onRequestAnalysis?: () => void
  onOpenViewer?: () => void
  className?: string
}

/** AI analysis status and result, always labelled AI-generated (Figma "AI Result Card"). */
export function AIResultCard({
  state,
  percent = 0,
  progress = 40,
  doctorAssessment,
  sample,
  hasBox = true,
  message: text,
  actions,
  pending,
  onRetry,
  onEscalate,
  onRequestAnalysis,
  onOpenViewer,
  className,
}: AIResultCardProps) {
  const done = state === 'completed' || state === 'doctor-review'
  const message = state === 'processing' ? undefined : (text ?? messages[state])
  return (
    <section
      className={cn(
        'flex flex-col gap-4 rounded-xl border border-gray-50 bg-gray-25 p-5',
        className,
      )}
    >
      <header className="flex items-center gap-2">
        <h3 className="min-w-0 flex-1 text-16-semibold text-gray-800">AI analysis</h3>
        <span className="flex items-center gap-1 rounded-full bg-primary-50 px-2 py-0.5 text-12-medium text-primary-700">
          <Info className="size-3" aria-hidden />
          AI-generated
        </span>
      </header>

      <div className="flex flex-col items-start gap-3">
        <StatusBadge status={badge[state]} />
        {message && (
          <p
            className={cn(
              'text-14-regular',
              state === 'waiting' ? 'text-gray-500' : 'text-gray-700',
            )}
          >
            {message}
          </p>
        )}
        {state === 'processing' && (
          <>
            <div
              role="progressbar"
              aria-valuenow={progress}
              className="h-2 w-full overflow-hidden rounded bg-gray-50"
            >
              <div
                className="h-2 rounded bg-primary-500 transition-[width] duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-14-regular text-gray-500">
              {text ?? 'Analyzing the image. This usually finishes within a short time.'}
            </p>
          </>
        )}
        {done && (
          <>
            <FractureSuspicionIndicator percent={percent} sample={sample} className="w-full" />
            {hasBox && (
              <p className="text-14-regular text-gray-500">
                A bounding box marks the suspected area on the image.
              </p>
            )}
          </>
        )}
        {state === 'completed' && (
          <p className="text-14-regular text-gray-500">
            The clinical team has been notified that the image and analysis are ready.
          </p>
        )}
        {state === 'doctor-review' && (
          <>
            <div className="flex w-full flex-col gap-1 rounded-lg border border-dashed border-gray-200 p-3">
              <p className="text-12-semibold text-gray-700">Doctor’s assessment</p>
              <p className="text-14-regular text-gray-500">
                {doctorAssessment ??
                  'Not recorded yet. Record your own assessment after reviewing the image.'}
              </p>
            </div>
            {onOpenViewer && <Button onClick={onOpenViewer}>Open in X-ray viewer</Button>}
          </>
        )}
        {actions ?? (
          <>
            {state === 'failed' && (
              <div className="flex gap-2">
                <Button loading={pending === 'retry'} disabled={!!pending} onClick={onRetry}>
                  Retry analysis
                </Button>
                <Button
                  variant="neutral"
                  loading={pending === 'escalate'}
                  disabled={!!pending}
                  onClick={onEscalate}
                >
                  Escalate
                </Button>
              </div>
            )}
            {state === 'escalation' && (
              <Button loading={pending === 'escalate'} onClick={onEscalate}>
                Escalate to admin
              </Button>
            )}
            {state === 'escalated' && (
              <Button feedback="success" aria-disabled>
                Escalated
              </Button>
            )}
            {state === 'missing' && (
              <Button variant="neutral" onClick={onRequestAnalysis}>
                Request analysis
              </Button>
            )}
          </>
        )}
      </div>

      <p className="flex gap-1.5 text-12-regular text-gray-500">
        <Info className="mt-px size-3.5 shrink-0" aria-hidden />
        Decision support only. It does not replace the doctor’s clinical judgment.
      </p>
    </section>
  )
}
