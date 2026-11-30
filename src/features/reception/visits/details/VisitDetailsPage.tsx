import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { getVisit, queryKeys } from '@/api'
import { Alert, Button, EmptyState } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { formatPhone } from '@/lib/patientRecord'
import { CardSkeleton, HeaderSkeleton } from '../../patients/details/DetailCard'
import { DetailLine, PatientIdentity, VisitCard } from '../shared/VisitCards'
import { shortDate } from '../shared/visitText'
import { VisitHeaderCard } from './VisitHeaderCard'
import { VisitInfoCards } from './VisitInfoCards'

const SIDE_LABEL = 'w-[90px]'

/**
 * Receptionist › Visit details (`/reception/visits/:visitId`).
 * New visit 2550:50411 · Priority assigned 2550:50506. Reception sees no clinical data.
 */
export function VisitDetailsPage() {
  const { visitId = '' } = useParams()
  const navigate = useNavigate()
  const [forcedLoading, setForcedLoading] = useState(false)
  const [noteDismissed, setNoteDismissed] = useState(false)
  const visit = useQuery({
    queryKey: queryKeys.visits.detail(visitId),
    queryFn: () => getVisit(visitId),
  })

  useDemoKeys({
    L: () => setForcedLoading((v) => !v),
    O: () => useDemoStore.getState().toggleOffline(),
  })

  if (forcedLoading || visit.isPending) {
    return (
      <div role="status" className="flex flex-col gap-4">
        <span className="sr-only">Loading visit…</span>
        <HeaderSkeleton />
        <div className="flex items-start gap-4">
          <CardSkeleton className="flex-1" />
          <CardSkeleton className="w-[340px] shrink-0" />
        </div>
      </div>
    )
  }

  if (visit.isError) {
    return (
      <section className="flex justify-center rounded-xl border border-gray-50 bg-gray-25 px-5 py-[18px]">
        <EmptyState
          type="error"
          title="Could not load this visit"
          description="We could not reach the server. Check your connection and try again."
          action={<Button onClick={() => void visit.refetch()}>Retry</Button>}
        />
      </section>
    )
  }

  const { patient } = visit.data
  return (
    <div className="flex flex-col gap-4">
      <VisitHeaderCard visit={visit.data} />
      <div className="flex items-start gap-4">
        <VisitInfoCards visit={visit.data} />
        <div className="flex w-[340px] shrink-0 flex-col gap-4">
          <VisitCard
            title="Patient"
            action={
              <Button variant="text" onClick={() => navigate(`/reception/patients/${patient.id}`)}>
                Open record
              </Button>
            }
          >
            <PatientIdentity patient={patient} />
            <DetailLine label="Phone" labelWidth={SIDE_LABEL}>
              {formatPhone(patient.phone) || '—'}
            </DetailLine>
            <DetailLine label="Registered" labelWidth={SIDE_LABEL}>
              {shortDate(patient.createdAt)}
            </DetailLine>
          </VisitCard>
          {!noteDismissed && (
            <Alert
              title="Clinical information is restricted"
              onDismiss={() => setNoteDismissed(true)}
              className="px-6 py-4"
            >
              Diagnosis, X-ray images and AI results are visible to clinical staff only.
            </Alert>
          )}
        </div>
      </div>
    </div>
  )
}
