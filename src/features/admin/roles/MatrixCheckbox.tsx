import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'

type Props = {
  checked: boolean
  /** Locked by the system: greyed and not clickable. */
  locked?: boolean
  label: string
  onChange?: (checked: boolean) => void
}

/** 20px permission cell box (Figma "Checkbox": Unchecked / Checked / Locked, 2009:1068). */
export function MatrixCheckbox({ checked, locked, label, onChange }: Props) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      aria-disabled={locked || undefined}
      disabled={locked}
      onClick={() => onChange?.(!checked)}
      className={cn(
        'flex size-5 cursor-pointer items-center justify-center rounded border-[1.5px] transition-colors',
        'focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-primary-200',
        locked
          ? 'cursor-not-allowed border-gray-100 bg-gray-50 text-gray-200'
          : checked
            ? 'border-primary-500 bg-primary-500 text-primary-25'
            : 'border-gray-300 bg-gray-25 hover:border-primary-400',
      )}
    >
      {checked && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
    </button>
  )
}
