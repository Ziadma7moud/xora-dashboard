import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Bordered box around a radio button or checkbox; blue while selected (Figma "Radio option"). */
export function OptionTile({ selected, children }: { selected: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        'flex h-[46px] min-w-0 flex-1 items-center rounded-lg border px-4 *:w-full',
        selected ? 'border-primary-400 bg-primary-25' : 'border-gray-50',
      )}
    >
      {children}
    </div>
  )
}

/** Label, row of option tiles, then the error or the helper text. */
export function OptionGroup({
  label,
  role,
  error,
  helper,
  children,
}: {
  label: string
  role: 'radiogroup' | 'group'
  error?: string
  helper?: string
  children: ReactNode
}) {
  return (
    <div role={role} aria-label={label} className="flex flex-col gap-2">
      <p className="text-14-medium text-gray-700">{label}</p>
      <div className="flex gap-3">{children}</div>
      {error ? (
        <p role="alert" className="text-12-regular text-error-500">
          {error}
        </p>
      ) : (
        helper && <p className="text-12-regular text-gray-500">{helper}</p>
      )}
    </div>
  )
}
