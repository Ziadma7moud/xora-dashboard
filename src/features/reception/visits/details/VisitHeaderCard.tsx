import { useState } from 'react'
import { Alert, PendingTag, PriorityBadge, StatusBadge, WaitingTimer } from '@/components/ui'
import type { VisitDetails } from '@/api'
import { useNow } from '@/hooks/useNow'
import { createdLabel, visitTimer } from '../shared/visitText'

/**
 * "Visit ER-2026-00432" header card. New visit (2550:50411): pending priority + timer tags and an
 * "Imaging Pending" tag. Priority assigned (2550:50506): priority, live timer and status, plus the
 * "Waiting time exceeded" alert once the timer is overdue.
 */
export function VisitHeaderCard({ visit }: { visit: VisitDetails }) {
  const now = useNow()
  const timer = visitTimer(visit, now)
  const [overdueDismissed, setOverdueDismissed] = useState(false)
  const overdue = timer?.state === 'overdue'

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-gray-50 bg-gray-25 px-6 py-4">
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="text-24-semibold text-gray-800">Visit {visit.id}</h1>
          <p className="truncate text-14-regular text-gray-500">
            {visit.patient.name} · {visit.patient.id} · {createdLabel(visit.arrivedAt)}
          </p>
        </div>
        {visit.priority ? (
          <>
            <PriorityBadge level={visit.priority} size="lg" />
            {timer && <WaitingTimer state={timer.state} label={timer.label} />}
            <StatusBadge status={visit.status} />
          </>
        ) : (
          <>
            <PendingTag size="medium" />
            <PendingTag size="medium" type="timer" />
            {visit.status === 'imaging-pending' ? (
              <PendingTag size="medium" label="Imaging Pending" className="text-12-medium!" />
            ) : (
              <StatusBadge status={visit.status} />
            )}
          </>
        )}
      </div>
      {overdue && !overdueDismissed && (
        <Alert
          type="error"
          title="Waiting time exceeded"
          onDismiss={() => setOverdueDismissed(true)}
        >
          This patient has passed the allowed waiting time and needs immediate attention.
        </Alert>
      )}
    </section>
  )
}
