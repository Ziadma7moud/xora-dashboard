import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

type RadioButtonProps = Omit<ComponentProps<'input'>, 'type'> & { label?: string }

/** Radio with label (Figma "Radio Button": Off / On). */
export function RadioButton({ label, disabled, className, ...props }: RadioButtonProps) {
  return (
    <label
      className={cn(
        'group inline-flex cursor-pointer items-center gap-2 text-14-regular',
        disabled ? 'cursor-not-allowed text-gray-300' : 'text-gray-800',
        className,
      )}
    >
      <input type="radio" className="peer sr-only" disabled={disabled} {...props} />
      <span
        aria-hidden
        className={cn(
          'relative flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-gray-300 bg-gray-25 transition-colors',
          'group-hover:border-primary-400 group-hover:bg-primary-25',
          'peer-checked:border-primary-500 group-hover:peer-checked:border-primary-500',
          'peer-focus-visible:border-3 peer-focus-visible:border-primary-200',
          'peer-disabled:border-gray-100 peer-disabled:bg-gray-50 peer-disabled:group-hover:border-gray-100 peer-disabled:group-hover:bg-gray-50',
          'after:hidden after:size-2.5 after:rounded-full after:bg-primary-500 peer-checked:after:block peer-disabled:after:bg-gray-300',
        )}
      />
      {label}
    </label>
  )
}
