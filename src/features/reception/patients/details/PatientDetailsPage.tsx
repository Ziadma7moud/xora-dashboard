import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { Alert, Button, EmptyState, Tabs, type TabItem } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { formatTime } from '@/lib/dates'
import { CardSkeleton, HeaderSkeleton } from './DetailCard'
import { DocumentsTab } from './DocumentsTab'
import { MedicalTab } from './MedicalTab'
import { PatientHeaderCard } from './PatientHeaderCard'
import { PersonalTab } from './PersonalTab'
import { usePatientDetails, type ForcedDetails } from './usePatientDetails'
import { VisitHistoryTab } from './VisitHistoryTab'

type TabValue = 'personal' | 'medical' | 'visits' | 'documents'

const tabs: TabItem<TabValue>[] = [
  { value: 'personal', label: 'Personal information' },
  { value: 'medical', label: 'Medical records' },
  { value: 'visits', label: 'Visit history' },
  { value: 'documents', label: 'Documents' },
]

/**
 * Receptionist › Patient details (`/reception/patients/:patientId?tab=`).
 * Personal information 2524:22735 · Medical records 2525:23400 · Visit history 2525:23656 ·
 * Documents 2525:23770 · Loading 2524:22948 · Could not load 2525:23955 · Record incomplete
 * 2533:26411 · Medical info unavailable 2533:26548 · Already in the active queue 2533:26662 ·
 * Updated 4176:33879.
 */
export function PatientDetailsPage() {
  const { patientId = '' } = useParams()
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const [params, setParams] = useSearchParams()
  const tab = tabs.find((t) => t.value === params.get('tab'))?.value ?? 'personal'
  const [forced, setForced] = useState<ForcedDetails>(null)
  const [offlineDismissed, setOfflineDismissed] = useState(false)
  const details = usePatientDetails(patientId, forced)

  const toggle = (view: Exclude<ForcedDetails, null>) =>
    setForced((v) => (v === view ? null : view))
  useDemoKeys({
    L: () => toggle('loading'),
    E: () => toggle('error'),
    F: () => toggle('medical-error'),
    O: () => useDemoStore.getState().toggleOffline(),
  })

  const setTab = (value: TabValue) =>
    setParams(value === 'personal' ? {} : { tab: value }, { replace: true })
  const retry = () => {
    setForced(null)
    details.refetch()
  }

  const { view } = details
  // The header stays on screen when only the tab content fails (2525:23955).
  const headerPatient = view.kind === 'ready' ? view.patient : details.cachedPatient

  return (
    <div className="flex flex-col gap-4">
      {!online && !offlineDismissed && (
        <Alert type="warning" title="You are offline" onDismiss={() => setOfflineDismissed(true)}>
          {details.lastUpdatedAt
            ? `Showing the last data received at ${formatTime(new Date(details.lastUpdatedAt).toISOString())}. `
            : ''}
          Changes cannot be saved until you reconnect.
        </Alert>
      )}

      {headerPatient && view.kind !== 'loading' ? (
        <PatientHeaderCard
          patient={headerPatient}
          activeVisit={view.kind === 'ready' ? view.record.activeVisit : undefined}
          onEdit={() => navigate(`/reception/patients/${patientId}/edit`)}
          onCreateVisit={() => navigate(`/reception/visits/new?patient=${patientId}`)}
        />
      ) : view.kind === 'loading' ? (
        <HeaderSkeleton />
      ) : null}

      <Tabs items={tabs} value={tab} onChange={setTab} className="border-gray-100! px-2" />

      {view.kind === 'loading' && (
        <div role="status" className="flex flex-col gap-4">
          <span className="sr-only">Loading patient…</span>
          <div className="grid grid-cols-2 gap-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <CardSkeleton />
        </div>
      )}

      {view.kind === 'error' && (
        <section className="flex justify-center rounded-xl border border-gray-50 bg-gray-25 px-5 py-[18px]">
          <EmptyState
            type="error"
            title="Could not load this patient"
            description="We could not reach the server. Check your connection and try again."
            action={<Button onClick={retry}>Retry</Button>}
          />
        </section>
      )}

      {view.kind === 'ready' && (
        <div role="tabpanel">
          {tab === 'personal' && <PersonalTab patient={view.patient} record={view.record} />}
          {tab === 'medical' && (
            <MedicalTab
              view={details.medical}
              onRetry={() => {
                setForced(null)
                details.refetchMedical()
              }}
            />
          )}
          {tab === 'visits' && <VisitHistoryTab visits={view.record.visits} />}
          {tab === 'documents' && (
            <DocumentsTab patientId={patientId} documents={view.record.documents} />
          )}
        </div>
      )}
    </div>
  )
}
