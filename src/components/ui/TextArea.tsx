import { useId, type ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { FieldLabel, FieldMessage } from './FieldMessage'
import { fieldBoxClass } from './fieldStyles'

type TextAreaProps = ComponentProps<'textarea'> & {
  label?: string
  helper?: string
  error?: string
}

/** Multi-line input for notes and diagnosis text (Figma "Text Area"). */
export function TextArea({
  label,
  helper,
  error,
  disabled,
  readOnly,
  className,
  id,
  rows,
  ...props
}: TextAreaProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const messageId = `${inputId}-message`

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <FieldLabel htmlFor={inputId} disabled={disabled}>
          {label}
        </FieldLabel>
      )}
      <div
        className={cn(
          'flex w-full rounded-lg',
          fieldBoxClass({ invalid: !!error, disabled, readOnly }),
        )}
      >
        <textarea
          id={inputId}
          rows={rows}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={!!error || undefined}
          aria-describedby={error || helper ? messageId : undefined}
          className={cn(
            'w-full resize-none bg-transparent px-3 py-2.5 text-14-regular outline-none placeholder:text-gray-400 disabled:cursor-not-allowed',
            !rows && 'h-[94px]',
          )}
          {...props}
        />
      </div>
      <FieldMessage id={messageId} error={error} helper={helper} disabled={disabled} />
    </div>
  )
}
