import { ChevronDown, ChevronUp } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { Avatar } from './Avatar'

type UserMenuTriggerProps = Omit<ComponentProps<'button'>, 'children'> & {
  name: string
  /** Job title shown under the name, e.g. "Emergency Physician". */
  title: string
  open?: boolean
}

/** Avatar + name + title; opens the account menu (Figma "User Menu Trigger"). */
export function UserMenuTrigger({
  name,
  title,
  open = false,
  disabled,
  className,
  ...props
}: UserMenuTriggerProps) {
  const Chevron = open ? ChevronUp : ChevronDown
  return (
    <button
      type="button"
      aria-haspopup="menu"
      aria-expanded={open}
      disabled={disabled}
      className={cn(
        'flex shrink-0 cursor-pointer items-center gap-2.5 rounded-lg border px-2 py-1 text-left transition-colors',
        'focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary-200',
        open ? 'border-primary-200 bg-primary-50' : 'border-transparent hover:bg-gray-50',
        'disabled:cursor-not-allowed disabled:bg-transparent',
        className,
      )}
      {...props}
    >
      <Avatar name={name} disabled={disabled} />
      <span className="flex flex-col whitespace-nowrap">
        <span className={cn('text-14-semibold', disabled ? 'text-gray-300' : 'text-gray-800')}>
          {name}
        </span>
        <span className={cn('text-12-regular', disabled ? 'text-gray-300' : 'text-gray-500')}>
          {title}
        </span>
      </span>
      <Chevron className={cn('size-4', disabled ? 'text-gray-300' : 'text-gray-500')} aria-hidden />
    </button>
  )
}
