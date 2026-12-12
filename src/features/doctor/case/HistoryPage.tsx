import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getPreviousVisits, queryKeys, type PreviousVisit } from '@/api'
import { Alert, Button, EmptyState, InfoField } from '@/components/ui'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { CardSkeleton } from '@/features/reception/patients/details/DetailCard'
import { formatDate } from '@/lib/dates'
import { NOT_RECORDED, SMOKING_LABEL } from '@/lib/patientRecord'
import { CaseCard } from '../shared/CaseCard'
import { useCaseContext } from './caseContext'
import { MedicalHistoryForm } from './MedicalHistoryForm'

const COLUMNS = 'grid grid-cols-[110px_minmax(0,200fr)_minmax(0,232fr)] gap-3 px-3 text-left'

/**
 * Case Details › Medical history (Figma 4041:18697, unavailable 4041:18875).
 * Demo key: E medical history unavailable.
 */
export function HistoryPage() {
  const { bundle, closed } = useCaseContext()
  const { visit, patient } = bundle
  const [editing, setEditing] = useState(false)
  const [forced, setForced] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const query = useQuery({
    queryKey: queryKeys.doctor.history(patient.id),
    queryFn: () => getPreviousVisits(patient.id),
  })
  useDemoKeys({ E: () => setForced((v) => !v) })

  const retry = () => {
    setForced(false)
    setDismissed(false)
    void query.refetch()
  }

  if (forced || (query.isError && !query.data)) {
    return (
      <>
        {!dismissed && (
          <Alert
            type="warning"
            title="Medical history is unavailable"
            actionLabel="Retry"
            onAction={retry}
            onDismiss={() => setDismissed(true)}
          >
            Records could not be loaded from the hospital system. Continue with caution.
          </Alert>
        )}
        <CaseCard className="items-center py-12">
          <EmptyState
            type="error"
            title="Could not load medical history"
            description="Ask the patient about chronic conditions, surgeries and medications, and record them in your report."
            action={<Button onClick={retry}>Retry</Button>}
          />
        </CaseCard>
      </>
    )
  }
  return (
    <div className="grid grid-cols-[minmax(0,640fr)_minmax(0,428fr)] items-start gap-4">
      {query.data ? (
        // Seen from an old case, later visits are not "previous".
        <PreviousVisits visits={query.data.filter((v) => v.arrivalTime < visit.arrivalTime)} />
      ) : (
        <CardSkeleton />
      )}
      {editing ? (
        <MedicalHistoryForm patient={patient} onClose={() => setEditing(false)} />
      ) : (
        <CaseCard
          title="Conditions & surgeries"
          action={
            !closed && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="cursor-pointer text-14-semibold text-primary-500 hover:underline"
              >
                Edit
              </button>
            )
          }
        >
          <div className="flex flex-col gap-5">
            <InfoField
              label="Chronic conditions"
              value={patient.medicalConditions || NOT_RECORDED}
            />
            <InfoField label="Previous surgeries" value={patient.pastSurgeries || NOT_RECORDED} />
            <InfoField label="Family history" value={patient.familyHistory || NOT_RECORDED} />
            <InfoField
              label="Smoking"
              value={patient.smoking ? SMOKING_LABEL[patient.smoking] : NOT_RECORDED}
            />
          </div>
        </CaseCard>
      )}
    </div>
  )
}

function PreviousVisits({ visits }: { visits: PreviousVisit[] }) {
  return (
    <CaseCard title="Previous emergency visits" flush>
      <div role="table" aria-label="Previous emergency visits">
        <div
          role="row"
          className={`${COLUMNS} rounded-lg bg-primary-25 py-2 text-14-semibold text-primary-600`}
        >
          <span role="columnheader">Date</span>
          <span role="columnheader">Reason</span>
          <span role="columnheader">Diagnosis</span>
        </div>
        {visits.map((v) => (
          <div
            key={v.id}
            role="row"
            className={`${COLUMNS} items-center border-b border-gray-50 py-[14px] text-14-regular text-gray-700`}
          >
            <span role="cell" className="text-gray-500">
              {formatDate(v.arrivalTime)}
            </span>
            <span role="cell" className="text-14-medium text-gray-800">
              {v.reasonForVisit}
            </span>
            <span role="cell">{v.diagnosis ?? '—'}</span>
          </div>
        ))}
        {visits.length === 0 && (
          <p className="px-3 py-[14px] text-14-regular text-gray-500">
            No previous emergency visits
          </p>
        )}
      </div>
    </CaseCard>
  )
}
