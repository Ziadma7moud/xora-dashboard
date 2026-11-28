import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Label + value pair for detail, profile and verification cards (Figma "Info Field"). */
export function InfoField({
  label,
  value,
  className,
}: {
  label: string
  value: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <p className="text-12-regular text-gray-400">{label}</p>
      <p className="text-14-medium text-gray-800">{value}</p>
    </div>
  )
}
