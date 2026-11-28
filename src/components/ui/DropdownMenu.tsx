import { Check } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/** Menu surface for select, dropdown and account menus (Figma "Dropdown Menu"). */
export function DropdownMenu({ className, ...props }: ComponentProps<'ul'>) {
  return (
    <ul
      role="listbox"
      className={cn(
        'flex flex-col gap-0.5 rounded-lg border border-gray-50 bg-gray-25 p-1',
        className,
      )}
      {...props}
    />
  )
}

type DropdownOptionProps = Omit<ComponentProps<'li'>, 'onSelect'> & {
  selected?: boolean
  disabled?: boolean
  /** Keyboard-highlighted option (shows the Hover state). */
  active?: boolean
  onSelect?: () => void
}

/** Single option row (Figma "Dropdown Option": Default / Hover / Selected / Disabled). */
export function DropdownOption({
  selected,
  disabled,
  active,
  onSelect,
  className,
  children,
  ...props
}: DropdownOptionProps) {
  return (
    <li
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      onClick={() => !disabled && onSelect?.()}
      className={cn(
        'flex h-9 cursor-pointer items-center gap-2 rounded-md px-3 text-14-regular text-gray-800',
        selected
          ? 'bg-primary-50 text-14-medium'
          : active
            ? 'bg-primary-25'
            : 'hover:bg-primary-25',
        disabled && 'cursor-not-allowed text-gray-300 hover:bg-transparent',
        className,
      )}
      {...props}
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {selected && <Check className="size-4 shrink-0 text-primary-600" aria-hidden />}
    </li>
  )
}
