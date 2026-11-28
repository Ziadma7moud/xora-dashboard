import { cn } from '@/lib/cn'

type FieldState = {
  invalid?: boolean
  valid?: boolean
  disabled?: boolean
  readOnly?: boolean
}

/**
 * Shared visual states of the Text Input / Text Area / Select field box (Figma 2009:838).
 * Focus = 2px primary/400 (1px border + 1px outline so content does not shift).
 */
export function fieldBoxClass({ invalid, valid, disabled, readOnly }: FieldState) {
  if (disabled) return 'border border-gray-50 bg-gray-50 text-gray-300'
  if (readOnly) return 'border border-gray-50 bg-gray-50 text-gray-700'
  return cn(
    'border bg-gray-25 text-gray-800',
    invalid ? 'border-error-400' : valid ? 'border-green-400' : 'border-gray-100 hover:border-gray-300',
    'focus-within:border-primary-400 focus-within:outline-1 focus-within:outline-primary-400',
  )
}
