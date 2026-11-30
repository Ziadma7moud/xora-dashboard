import { Eye, EyeOff, Search } from 'lucide-react'
import { useId, useState, type ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { FieldLabel, FieldMessage } from './FieldMessage'
import { fieldBoxClass } from './fieldStyles'

type TextInputProps = Omit<ComponentProps<'input'>, 'type'> & {
  /** Figma Type: Text (also email/tel/number), Password, Search. */
  type?: 'text' | 'email' | 'tel' | 'number' | 'password' | 'search'
  label?: string
  helper?: string
  /** Validation error — shows the Invalid state and message. */
  error?: string
  /** Invalid state without its own message (the message sits under a sibling field). */
  invalid?: boolean
  /** Success message — shows the Valid state ("Looks good."). */
  valid?: string
  /** Extra classes for the 56px field box (e.g. the header search uses the hover border). */
  fieldClassName?: string
  /** Label text size: 14 (default) or 16 (auth screens). */
  labelSize?: 14 | 16
  /** Keep the 16px helper row even when empty, so fields don't jump when a message appears (app forms). */
  reserveMessage?: boolean
  /** 40px toolbar field with an 18px search icon (Figma Imaging History 4428:57394). */
  compact?: boolean
}

/** Single-line input (Figma "Text Input"). Works with React Hook Form via spread `register()`. */
export function TextInput({
  type = 'text',
  label,
  helper,
  error,
  invalid,
  valid,
  disabled,
  readOnly,
  className,
  fieldClassName,
  labelSize,
  reserveMessage,
  compact,
  id,
  ...props
}: TextInputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const messageId = `${inputId}-message`
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'
  const isSearch = type === 'search'
  const iconColor = disabled ? 'text-gray-300' : isSearch ? 'text-gray-400' : 'text-gray-500'

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {label && (
        <FieldLabel htmlFor={inputId} disabled={disabled} size={labelSize}>
          {label}
        </FieldLabel>
      )}
      <div
        className={cn(
          'flex w-full items-center gap-2 overflow-hidden rounded-lg',
          compact ? 'h-10 px-[15px]' : 'h-14 px-3',
          fieldBoxClass({ invalid: !!error || invalid, valid: !!valid, disabled, readOnly }),
          fieldClassName,
        )}
      >
        {isSearch && (
          <Search
            className={cn('shrink-0', compact ? 'size-[18px]' : 'size-6', iconColor)}
            strokeWidth={1.5}
            aria-hidden
          />
        )}
        <input
          id={inputId}
          type={isPassword && showPassword ? 'text' : type}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={!!error || invalid || undefined}
          aria-describedby={error || valid || helper ? messageId : undefined}
          className="min-w-0 flex-1 bg-transparent text-14-regular outline-none placeholder:text-gray-400 disabled:cursor-not-allowed [&::-webkit-search-cancel-button]:hidden"
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            disabled={disabled}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className={cn('shrink-0 cursor-pointer rounded disabled:cursor-not-allowed', iconColor)}
          >
            {showPassword ? (
              <EyeOff className="size-6" strokeWidth={1.5} aria-hidden />
            ) : (
              <Eye className="size-6" strokeWidth={1.5} aria-hidden />
            )}
          </button>
        )}
      </div>
      <FieldMessage
        id={messageId}
        error={error}
        valid={valid}
        helper={helper}
        disabled={disabled}
        errorSize={14}
      />
      {reserveMessage && !error && !valid && !helper && <span className="h-4" aria-hidden />}
    </div>
  )
}
