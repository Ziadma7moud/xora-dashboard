import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

type SwitchProps = Omit<ComponentProps<'button'>, 'onChange' | 'value'> & {
  checked: boolean
  onCheckedChange?: (checked: boolean) => void
  /** Accessible name when there is no visible label next to it. */
  label?: string
}

/** On/Off toggle used in Settings and Permissions (Figma "Switch", 40×24). */
export function Switch({
  checked,
  onCheckedChange,
  label,
  className,
  disabled,
  ...props
}: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange?.(!checked)}
      className={cn(
        'relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors',
        'focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-primary-200 disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-primary-500' : 'bg-gray-100',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          'size-5 rounded-full bg-gray-25 transition-transform',
          checked && 'translate-x-4',
        )}
      />
    </button>
  )
}
