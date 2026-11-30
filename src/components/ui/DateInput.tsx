import { Calendar } from 'lucide-react'
import { useId, useRef } from 'react'
import { cn } from '@/lib/cn'
import { daysAgo } from '@/lib/dates'
import { FieldLabel, FieldMessage } from './FieldMessage'
import { fieldBoxClass } from './fieldStyles'

type Display = 'short' | 'numeric' | 'day'

type DateInputProps = {
  /** ISO date `YYYY-MM-DD`. */
  value?: string
  onChange?: (value: string) => void
  onBlur?: () => void
  name?: string
  label?: string
  helper?: string
  error?: string
  disabled?: boolean
  /** Latest selectable date, ISO (Figma "Future dates disabled"). */
  max?: string
  min?: string
  /**
   * `short` = "12 Mar 2026" (default); `numeric` = "12 / 03 / 2026" (date of birth fields);
   * `day` = "Today, 12 Mar 2026" (date filters).
   */
  display?: Display
  'aria-label'?: string
  className?: string
  id?: string
}

const displayFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

/** Formats `2026-03-12` as `12 Mar 2026`, or `12 / 03 / 2026` when numeric (Figma date display). */
function formatDate(iso: string, display: Display) {
  const date = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(date.getTime())) return iso
  if (display === 'numeric') return iso.split('-').reverse().join(' / ')
  const text = displayFormat.format(date)
  if (display !== 'day') return text
  const days = daysAgo(date.toISOString())
  return days === 0 ? `Today, ${text}` : days === 1 ? `Yesterday, ${text}` : text
}

/**
 * Closed date field (Figma "Select", Type=Date). Opens the browser date picker for now —
 * the custom "Date Picker Popover" (2023:1372) will replace it when a screen needs it.
 */
export function DateInput({
  value,
  onChange,
  onBlur,
  name,
  label,
  helper,
  error,
  disabled,
  max,
  min,
  display = 'short',
  className,
  id,
  'aria-label': ariaLabel,
}: DateInputProps) {
  const autoId = useId()
  const fieldId = id ?? autoId
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <FieldLabel htmlFor={fieldId} disabled={disabled}>
          {label}
        </FieldLabel>
      )}
      <div
        className={cn(
          'relative flex h-10 w-full items-center gap-2 rounded-lg px-3',
          fieldBoxClass({ invalid: !!error, disabled }),
        )}
      >
        <span
          className={cn(
            'min-w-0 flex-1 truncate text-14-regular',
            !value && !disabled && 'text-gray-400',
          )}
        >
          {value ? formatDate(value, display) : 'DD / MM / YYYY'}
        </span>
        <Calendar
          className={cn('size-[18px] shrink-0', disabled ? 'text-gray-300' : 'text-gray-500')}
          aria-hidden
        />
        <input
          ref={inputRef}
          id={fieldId}
          name={name}
          type="date"
          value={value ?? ''}
          min={min}
          max={max}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-invalid={!!error || undefined}
          onChange={(e) => onChange?.(e.target.value)}
          onBlur={onBlur}
          onClick={() => inputRef.current?.showPicker?.()}
          className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />
      </div>
      <FieldMessage error={error} helper={helper} disabled={disabled} />
    </div>
  )
}
