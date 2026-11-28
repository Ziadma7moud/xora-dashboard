import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { getPatient, queryKeys } from '@/api'
import { Button, EmptyState, PageTitle } from '@/components/ui'
import { CardSkeleton } from '../details/DetailCard'
import { ResultCard } from '../shared/ResultCard'
import { EditPatientForm } from './EditPatientForm'

/** Receptionist › Edit Patient (`/reception/patients/:patientId/edit`, Figma 4168:33205). */
export function EditPatientPage() {
  const { patientId = '' } = useParams()
  const navigate = useNavigate()
  const [saved, setSaved] = useState(false)
  const patient = useQuery({
    queryKey: queryKeys.patients.detail(patientId),
    queryFn: () => getPatient(patientId),
  })
  const detailsPath = `/reception/patients/${patientId}`

  if (saved) return <SavedCard onBack={() => navigate(detailsPath)} />

  return (
    <div className="flex min-h-full flex-col">
      <PageTitle
        compact
        title="Edit patient"
        subtitle={`${patient.data ? `${patient.data.name} · ${patient.data.id}. ` : ''}Update personal and contact details. Fields marked * are required.`}
      />
      {patient.data ? (
        <EditPatientForm
          // Re-mount with fresh defaults if the saved record changes underneath.
          key={patient.data.updatedAt ?? patient.data.registeredAt}
          patient={patient.data}
          onSaved={() => setSaved(true)}
          onLeave={() => navigate(detailsPath)}
        />
      ) : patient.isError ? (
        <section className="mt-9 flex justify-center rounded-xl border border-gray-50 bg-gray-25 px-5 py-[18px]">
          <EmptyState
            type="error"
            title="Could not load this patient"
            description="We could not reach the server. Check your connection and try again."
            action={<Button onClick={() => void patient.refetch()}>Retry</Button>}
          />
        </section>
      ) : (
        <div role="status" className="mt-9 grid grid-cols-2 gap-4">
          <span className="sr-only">Loading patient…</span>
          <CardSkeleton />
          <CardSkeleton />
        </div>
      )}
    </div>
  )
}

/** Success (Figma 4168:34433): the form is replaced by a confirmation card, 267px below the header. */
function SavedCard({ onBack }: { onBack: () => void }) {
  return (
    <ResultCard
      title="Patient information updated"
      description="The patient’s information has been successfully updated."
      actions={<Button onClick={onBack}>Back to patient details</Button>}
    />
  )
}
