import { Alert } from '@/components/ui'
import { formatTime } from '@/lib/dates'
import { useCompletedCase } from './useCompletedCase'

/** "Case completed" on the dashboard and the queue after a case was closed (4234:38892, 4234:39161). */
export function CompletedAlert({ page }: { page: 'dashboard' | 'queue' }) {
  const { completed, clear } = useCompletedCase()
  if (!completed) return null
  return (
    <Alert type="success" banner={page === 'queue'} title="Case completed" onDismiss={clear}>
      {page === 'queue'
        ? `${completed.name} was removed from the waiting queue.`
        : `${completed.name}’s case was closed at ${formatTime(completed.at)} and removed from your active cases.`}
    </Alert>
  )
}
