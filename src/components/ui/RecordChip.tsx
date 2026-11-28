import { CircleCheck, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/cn'

/** "Record complete" / "Record incomplete" pill — always text + icon (Figma "Record chip"). */
export function RecordChip({ complete, className }: { complete: boolean; className?: string }) {
  const Icon = complete ? CircleCheck : TriangleAlert
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-12-medium whitespace-nowrap',
        complete ? 'bg-green-50 text-green-700' : 'bg-warning-100 text-warning-800',
        className,
      )}
    >
      <Icon className="size-3" aria-hidden />
      {complete ? 'Record complete' : 'Record incomplete'}
    </span>
  )
}
