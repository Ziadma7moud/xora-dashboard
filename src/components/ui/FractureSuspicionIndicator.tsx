import { cn } from '@/lib/cn'

type FractureSuspicionIndicatorProps = {
  /** AI-estimated suspicion, 0–100. */
  percent: number
  /** Shows the gray "Sample value" chip (design samples only). */
  sample?: boolean
  className?: string
}

/**
 * AI fracture suspicion bar (Figma "Fracture Suspicion Indicator").
 * Neutral primary colour on purpose — not red/green — so it is not read as a verdict.
 */
export function FractureSuspicionIndicator({
  percent,
  sample,
  className,
}: FractureSuspicionIndicatorProps) {
  const value = Math.min(100, Math.max(0, Math.round(percent)))
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center gap-2">
        <p className="min-w-0 flex-1 text-14-medium text-gray-700">Fracture suspicion</p>
        <p className="text-20-bold text-gray-800">{value}%</p>
      </div>
      <div
        role="meter"
        aria-label="Fracture suspicion"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 overflow-hidden rounded bg-gray-50"
      >
        <div className="h-2 rounded bg-primary-500" style={{ width: `${value}%` }} />
      </div>
      <div className="flex min-w-0 items-center gap-1.5">
        {sample && (
          <span className="shrink-0 rounded-full bg-gray-50 px-2 py-0.5 text-12-medium text-gray-700">
            Sample value
          </span>
        )}
        <p className="truncate text-12-regular text-gray-500">
          Percentage is AI-estimated suspicion, not a diagnosis.
        </p>
      </div>
    </div>
  )
}
