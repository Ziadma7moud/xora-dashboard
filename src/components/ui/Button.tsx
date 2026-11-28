import { Check, LoaderCircle, X } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'neutral' | 'text' | 'destructive'

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant
  /** md = standard 40px button; action = 48px page action ("Register new patient"); lg = 56px auth form button. */
  size?: 'md' | 'action' | 'lg'
  /** Shows the spinner and blocks clicks (Figma State=Loading). */
  loading?: boolean
  /** Action result feedback — Primary only (Figma State=Success / Error). */
  feedback?: 'success' | 'error'
  /** Optional leading icon. */
  icon?: ReactNode
  /** Optional trailing icon, e.g. the plus on "Register new patient". */
  iconEnd?: ReactNode
}

const base =
  'relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 whitespace-nowrap transition-colors ' +
  'focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary-200 disabled:cursor-not-allowed'

const variants: Record<ButtonVariant, { idle: string; loading: string; disabled: string }> = {
  primary: {
    idle: 'bg-primary-500 text-primary-25 hover:bg-primary-600 active:bg-primary-700',
    loading: 'bg-primary-600 text-primary-25',
    disabled: 'bg-gray-50 text-gray-300',
  },
  neutral: {
    idle: 'border border-gray-100 bg-gray-25 text-gray-700 hover:bg-gray-50 active:bg-gray-100',
    loading: 'border border-gray-100 bg-gray-25 text-gray-700',
    disabled: 'border border-gray-50 bg-gray-25 text-gray-200',
  },
  text: {
    idle: 'text-primary-500 hover:bg-primary-50 active:bg-primary-100',
    loading: 'text-primary-500',
    disabled: 'text-gray-200',
  },
  destructive: {
    idle: 'bg-error-500 text-error-25 hover:bg-error-600 active:bg-error-700',
    loading: 'bg-error-500 text-error-25',
    disabled: 'bg-gray-50 text-gray-300',
  },
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  feedback,
  icon,
  iconEnd,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  const v = variants[variant]
  let look = loading ? v.loading : disabled ? v.disabled : v.idle
  if (variant === 'primary' && !loading && !disabled && feedback === 'success') {
    look = 'bg-green-500 text-green-25'
  } else if (variant === 'primary' && !loading && !disabled && feedback === 'error') {
    look = 'bg-error-500 text-error-25'
  }
  const font = size !== 'md' || variant === 'text' ? 'text-16-semibold' : 'text-14-semibold'
  const height = { md: 'h-10', action: 'h-12', lg: 'h-14' }[size]

  let leading = icon
  if (loading) leading = <LoaderCircle className="size-4 animate-spin" aria-hidden />
  else if (variant === 'primary' && feedback === 'success')
    leading = <Check className="size-4" aria-hidden />
  else if (variant === 'primary' && feedback === 'error')
    leading = <X className="size-4" aria-hidden />

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(base, height, font, look, className)}
      {...props}
    >
      {leading}
      {children}
      {iconEnd}
    </button>
  )
}
