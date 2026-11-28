import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type IconButtonProps = Omit<ComponentProps<'button'>, 'children'> & {
  variant?: 'primary' | 'neutral'
  icon: ReactNode
  /** Required: icon-only buttons need an accessible name. */
  label: string
}

const variants = {
  primary:
    'bg-primary-500 text-primary-25 hover:bg-primary-600 active:bg-primary-700 disabled:bg-gray-50 disabled:text-gray-300',
  neutral:
    'border border-gray-100 bg-gray-25 text-gray-700 hover:bg-gray-50 active:bg-gray-100 ' +
    'disabled:border-gray-50 disabled:bg-gray-25 disabled:text-gray-200',
}

/** 40px square icon-only button (Figma "Icon Button"). Icons render at 20px. */
export function IconButton({
  variant = 'primary',
  icon,
  label,
  className,
  type = 'button',
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors [&_svg]:size-5',
        'focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary-200 disabled:cursor-not-allowed',
        variants[variant],
        className,
      )}
      {...props}
    >
      {icon}
    </button>
  )
}
