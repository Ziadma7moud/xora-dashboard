import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { isNetworkError } from '@/api'
import { Alert, Button, EmptyState } from '@/components/ui'
import { CardSkeleton, HeaderSkeleton } from '@/features/reception/patients/details/DetailCard'
import { CaseCard } from './CaseCard'
import { CaseHeaderUnavailable } from './CaseHeaderCard'
import { doctorPaths } from './caseText'

/** Loading skeleton of the case pages (not drawn in Figma; same pattern as the other sections). */
export function CaseSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">Loading case…</span>
      <HeaderSkeleton />
      <div className="grid grid-cols-2 items-start gap-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  )
}

/** The case could not be read (Figma 4247:42828); a connection problem can be retried. */
export function CaseUnavailable({
  error,
  onRetry,
  tabs,
  headerActions,
}: {
  error: unknown
  onRetry: () => void
  tabs?: ReactNode
  headerActions?: ReactNode
}) {
  const navigate = useNavigate()
  const [dismissed, setDismissed] = useState(false)
  const retryable = isNetworkError(error)
  const back = () => navigate(doctorPaths.cases)
  return (
    <div className="flex flex-col gap-4">
      <CaseHeaderUnavailable actions={headerActions} />
      {tabs}
      {!dismissed && (
        <Alert
          type="warning"
          title="Case details are unavailable"
          actionLabel="Back to list"
          onAction={back}
          onDismiss={() => setDismissed(true)}
        >
          {retryable
            ? 'We could not reach the server. Check your connection and try again.'
            : 'No patient information is available for this case.'}
        </Alert>
      )}
      <CaseCard className="items-center py-12">
        <EmptyState
          type="error"
          title="Patient details unavailable"
          description={
            retryable
              ? 'We could not reach the server. Check your connection and try again.'
              : 'Return to the list and open a case that has details.'
          }
          action={
            retryable ? (
              <Button onClick={onRetry}>Retry</Button>
            ) : (
              <Button onClick={back}>Back to list</Button>
            )
          }
        />
      </CaseCard>
    </div>
  )
}
