import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui'
import { cn } from '@/lib/cn'

type SubmitProps = {
  loading: boolean
  loadingLabel: string
  disabled?: boolean
  children: ReactNode
}

/**
 * 56px full-width primary submit button of the auth cards.
 * The auth frames draw the Loading state on primary/500 (the Button component uses primary/600).
 */
export function AuthSubmitButton({ loading, loadingLabel, disabled, children }: SubmitProps) {
  return (
    <Button
      type="submit"
      size="lg"
      loading={loading}
      disabled={disabled}
      className={cn('w-full', loading && 'bg-primary-500!')}
    >
      {loading ? loadingLabel : children}
    </Button>
  )
}

const textActionClass =
  'flex h-14 w-full cursor-pointer items-center justify-center rounded-lg px-4 text-16-semibold text-primary-600 ' +
  'hover:bg-primary-25 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary-200'

type TextActionProps = { children: ReactNode } & (
  { to: string; onClick?: never } | { onClick: () => void; to?: never }
)

/** 56px text-style action under the main button ("Back to log in", "Use a different email"). */
export function AuthTextAction({ to, onClick, children }: TextActionProps) {
  if (to) {
    return (
      <Link to={to} className={textActionClass}>
        {children}
      </Link>
    )
  }
  return (
    <button type="button" onClick={onClick} className={textActionClass}>
      {children}
    </button>
  )
}
