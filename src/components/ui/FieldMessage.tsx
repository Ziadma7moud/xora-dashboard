import { CircleAlert, CircleCheck } from 'lucide-react'
import { cn } from '@/lib/cn'

type FieldMessageProps = {
  id?: string
  error?: string
  valid?: string
  helper?: string
  disabled?: boolean
  /**
   * Error text size: 12/regular + 14px icon (Select, Date, Text Area) or 14/regular + 16px icon
   * (Text Input, Figma 2009:566).
   */
  errorSize?: 12 | 14
}

/** Helper / validation row that sits directly under every form field. */
export function FieldMessage({
  id,
  error,
  valid,
  helper,
  disabled,
  errorSize = 12,
}: FieldMessageProps) {
  if (error) {
    return (
      <p
        id={id}
        role="alert"
        className={cn(
          'flex items-center gap-1.5 text-error-500',
          errorSize === 14 ? 'text-14-regular' : 'text-12-regular',
        )}
      >
        <CircleAlert
          className={cn('shrink-0', errorSize === 14 ? 'size-4' : 'size-3.5')}
          aria-hidden
        />
        {error}
      </p>
    )
  }
  if (valid) {
    return (
      <p id={id} className="flex items-center gap-1.5 text-12-regular text-green-600">
        <CircleCheck className="size-3.5 shrink-0" aria-hidden />
        {valid}
      </p>
    )
  }
  if (!helper) return null
  return (
    <p id={id} className={cn('text-12-regular', disabled ? 'text-gray-300' : 'text-gray-500')}>
      {helper}
    </p>
  )
}

export function FieldLabel({
  htmlFor,
  children,
  disabled,
  size = 14,
}: {
  htmlFor?: string
  children: string
  disabled?: boolean
  /** 14/medium in app forms, 16/medium on the auth screens. */
  size?: 14 | 16
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        size === 16 ? 'text-16-medium' : 'text-14-medium',
        disabled ? 'text-gray-300' : 'text-gray-700',
      )}
    >
      {children}
    </label>
  )
}
