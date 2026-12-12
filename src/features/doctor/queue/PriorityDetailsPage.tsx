import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Alert, Button } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { useNow } from '@/hooks/useNow'
import { formatDuration } from '@/lib/timer'
import { seenAtOf } from '@/lib/visit'
import { CaseCard } from '../shared/CaseCard'
import { CaseHeaderCard } from '../shared/CaseHeaderCard'
import { CaseSkeleton, CaseUnavailable } from '../shared/CaseStates'
import { doctorPaths } from '../shared/caseText'
import { caseHeaderTimer } from '../shared/caseTimer'
import { useCase } from '../shared/useCase'
import { CaseStatusCard, PriorityCard } from './PriorityCards'

/**
 * Doctor › Patient Priority Details (`/doctor/queue/:visitId`), Figma 4040:17307.
 * Demo keys: L loading · O offline · A show the overdue alert again.
 */
export function PriorityDetailsPage() {
  const { visitId = '' } = useParams()
  const navigate = useNavigate()
  const now = useNow()
  const [forcedLoading, setForcedLoading] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const query = useCase(visitId, 'patient')

  useDemoKeys({
    L: () => setForcedLoading((v) => !v),
    O: () => useDemoStore.getState().toggleOffline(),
    A: () => setDismissed(false),
  })

  if (forcedLoading || query.isPending) return <CaseSkeleton />
  if (!query.data) return <CaseUnavailable error={query.error} onRetry={() => query.refetch()} />

  const { visit } = query.data
  const waiting = visit.status === 'waiting_doctor' || visit.status === 'called'
  const overdue =
    waiting && caseHeaderTimer({ ...visit, seenAt: seenAtOf(visit) }, now)?.state === 'overdue'
  return (
    <div className="flex flex-col gap-4">
      <CaseHeaderCard
        visit={visit}
        actions={
          <>
            <Button variant="neutral" onClick={() => navigate(doctorPaths.queue)}>
              Back to queue
            </Button>
            <Button onClick={() => navigate(doctorPaths.case(visit.id))}>Open case</Button>
          </>
        }
      />
      {overdue && !dismissed && (
        <Alert type="error" title="Waiting time exceeded" onDismiss={() => setDismissed(true)}>
          {visit.priority === 'critical' ? 'Critical patients need' : 'This patient needs'}{' '}
          immediate attention. {visit.patient.fullName} has waited{' '}
          {formatDuration((now - Date.parse(visit.dueAt!)) / 1000)} past the allowed time.
        </Alert>
      )}
      <div className="grid grid-cols-[minmax(0,540fr)_minmax(0,528fr)] items-start gap-4">
        <PriorityCard visit={visit} now={now} />
        <div className="flex min-w-0 flex-col gap-4">
          <CaseStatusCard bundle={query.data} />
          <CaseCard title="Reason for visit">
            <p className="-mt-2 text-14-regular text-gray-700">{visit.reasonForVisit}</p>
          </CaseCard>
        </div>
      </div>
    </div>
  )
}
