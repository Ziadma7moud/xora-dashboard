import { ChevronDown } from 'lucide-react'
import { useCallback, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useClickOutside } from '@/hooks/useClickOutside'
import { cn } from '@/lib/cn'
import { DropdownMenu, DropdownOption } from './DropdownMenu'
import { FieldLabel, FieldMessage } from './FieldMessage'
import { fieldBoxClass } from './fieldStyles'

export type SelectOption = { value: string; label: string; disabled?: boolean }

type SelectProps = {
  options: SelectOption[]
  value?: string
  onChange?: (value: string) => void
  onBlur?: () => void
  name?: string
  label?: string
  /** Accessible name for a select without a visible label (table toolbars). */
  'aria-label'?: string
  placeholder?: string
  helper?: string
  error?: string
  disabled?: boolean
  className?: string
  id?: string
}

/** Closed field + dropdown menu (Figma "Select", Type=Select). Controlled; use RHF `Controller`. */
export function Select({
  options,
  value,
  onChange,
  onBlur,
  name,
  label,
  'aria-label': ariaLabel,
  placeholder = 'Select',
  helper,
  error,
  disabled,
  className,
  id,
}: SelectProps) {
  const autoId = useId()
  const fieldId = id ?? autoId
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const selected = options.find((o) => o.value === value)

  const close = useCallback(() => {
    setOpen(false)
    onBlur?.()
  }, [onBlur])
  useClickOutside(rootRef, close, open)

  const choose = (option: SelectOption) => {
    if (option.disabled) return
    onChange?.(option.value)
    close()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setOpen(true)
      setActiveIndex((i) => (i + step + options.length) % options.length)
    } else if ((event.key === 'Enter' || event.key === ' ') && open && options[activeIndex]) {
      event.preventDefault()
      choose(options[activeIndex])
    }
  }

  return (
    <div ref={rootRef} className={cn('relative flex flex-col gap-1.5', className)}>
      {label && (
        <FieldLabel htmlFor={fieldId} disabled={disabled}>
          {label}
        </FieldLabel>
      )}
      <button
        id={fieldId}
        name={name}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={!!error || undefined}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={onKeyDown}
        className={cn(
          'flex h-10 w-full cursor-pointer items-center gap-2 rounded-lg px-3 text-left outline-none disabled:cursor-not-allowed',
          fieldBoxClass({ invalid: !!error, disabled }),
          open && !error && 'border-primary-400 outline-1 outline-primary-400',
        )}
      >
        <span
          className={cn(
            'min-w-0 flex-1 truncate text-14-regular',
            !selected && !disabled && 'text-gray-400',
          )}
        >
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          className={cn('size-[18px] shrink-0', disabled ? 'text-gray-300' : 'text-gray-500')}
          aria-hidden
        />
      </button>
      {open && (
        <DropdownMenu className="absolute top-full z-20 mt-1 w-full">
          {options.map((option, index) => (
            <DropdownOption
              key={option.value}
              selected={option.value === value}
              disabled={option.disabled}
              active={index === activeIndex}
              onSelect={() => choose(option)}
            >
              {option.label}
            </DropdownOption>
          ))}
        </DropdownMenu>
      )}
      <FieldMessage error={error} helper={helper} disabled={disabled} />
    </div>
  )
}
