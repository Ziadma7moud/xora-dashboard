import type { ReactNode } from 'react'
import { Alert, SkeletonList } from '@/components/ui'
import { cn } from '@/lib/cn'

const gaps = { 1: 'gap-1', 3: 'gap-3', 4: 'gap-4' }

/** White section card with an 18/semibold title (Profile, Edit profile, Change password). */
export function ProfileCard({
  title,
  children,
  gap = 4,
  className,
}: {
  title?: string
  children: ReactNode
  /** Space between title and content: 16px (default), 12px (requirements), 4px (security rows). */
  gap?: keyof typeof gaps
  className?: string
}) {
  return (
    <section
      className={cn(
        'flex flex-col rounded-xl border border-gray-100 bg-gray-25 p-6',
        gaps[gap],
        className,
      )}
    >
      {title && <h2 className="text-18-semibold text-gray-800">{title}</h2>}
      {children}
    </section>
  )
}

/** Loading / error placeholder while the signed-in user is fetched. */
export function ProfileLoadState({
  error,
  onRetry,
}: {
  error?: Error | null
  onRetry: () => void
}) {
  if (error) {
    return (
      <Alert
        type="error"
        title="Could not load your profile"
        actionLabel="Retry"
        onAction={onRetry}
      >
        {error.message}
      </Alert>
    )
  }
  return (
    <ProfileCard>
      <SkeletonList rows={4} label="Loading your profile…" />
    </ProfileCard>
  )
}

/** Two-column field grid inside a form card (Figma "Field row": 24px between columns). */
export function FormGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 items-start gap-x-6 gap-y-4">{children}</div>
}

/** Two equal columns that stretch from 1280 to 1920; each card keeps its own height. */
export function TwoColumns({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 items-start gap-4">{children}</div>
}
