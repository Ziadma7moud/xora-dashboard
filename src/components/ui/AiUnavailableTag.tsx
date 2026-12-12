import { CircleAlert } from 'lucide-react'
import { cn } from '@/lib/cn'

/**
 * Next to the priority of a case the AI could not analyse: "Urgent" is then the default, not a
 * result. Not drawn in Figma (docs/figma-issues.md); it uses the neutral look of the Pending Tag.
 */
export function AiUnavailableTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-2 text-12-medium whitespace-nowrap text-gray-700',
        className,
      )}
    >
      <CircleAlert className="size-4" aria-hidden />
      AI unavailable
    </span>
  )
}
