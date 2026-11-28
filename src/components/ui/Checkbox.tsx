import { Check, Minus } from 'lucide-react'
import { useEffect, useRef, type ComponentProps } from 'react'
import { cn } from '@/lib/cn'

type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
  label?: string
  /** Partial selection (e.g. permission groups). */
  indeterminate?: boolean
}

/** Checkbox with label (Figma "Checkbox": Unchecked / Checked / Indeterminate). */
export function Checkbox({
  label,
  indeterminate = false,
  disabled,
  className,
  checked,
  ...props
}: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate
  }, [indeterminate])

  return (
    <label
      className={cn(
        'group inline-flex cursor-pointer items-center gap-2 text-14-regular',
        disabled ? 'cursor-not-allowed text-gray-300' : 'text-gray-800',
        className,
      )}
    >
      <input
        ref={ref}
        type="checkbox"
        className="peer sr-only"
        disabled={disabled}
        checked={checked}
        {...props}
      />
      <span
        aria-hidden
        className={cn(
          'flex size-5 shrink-0 items-center justify-center rounded border-[1.5px] border-gray-300 bg-gray-25 text-primary-25 transition-colors',
          'group-hover:border-primary-400 group-hover:bg-primary-25',
          'peer-checked:border-primary-500 peer-checked:bg-primary-500 group-hover:peer-checked:border-primary-600 group-hover:peer-checked:bg-primary-600',
          'peer-indeterminate:border-primary-500 peer-indeterminate:bg-primary-500 group-hover:peer-indeterminate:bg-primary-600',
          'peer-focus-visible:border-3 peer-focus-visible:border-primary-200',
          'peer-disabled:border-gray-100 peer-disabled:bg-gray-50 peer-disabled:text-gray-300',
          'peer-disabled:group-hover:border-gray-100 peer-disabled:group-hover:bg-gray-50',
          'peer-checked:[&>.check]:block peer-indeterminate:[&>.check]:hidden peer-indeterminate:[&>.minus]:block [&>svg]:hidden',
        )}
      >
        <Check className="check size-3.5" />
        <Minus className="minus size-3.5" />
      </span>
      {label}
    </label>
  )
}
