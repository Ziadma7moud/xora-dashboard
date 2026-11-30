import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, PageTitle } from '@/components/ui'
import type { Patient } from '@/types/models'
import { ResultCard } from '../shared/ResultCard'
import { RegisterPatientForm } from './RegisterPatientForm'

const PATIENTS_PATH = '/reception/patients'

/** Receptionist › Register new patient (`/reception/patients/new`, Figma 2491:29729). */
export function RegisterPatientPage() {
  const navigate = useNavigate()
  const [registered, setRegistered] = useState<Patient | null>(null)
  // Bumped by "Register another" so the form starts again from empty.
  const [formKey, setFormKey] = useState(0)

  if (registered) {
    return (
      <ResultCard
        title="Patient registered"
        description={`Patient file ${registered.patientCode} was created for ${registered.fullName}. You can now create an emergency visit.`}
        actions={
          <>
            <Button onClick={() => navigate(`/reception/visits/new?patient=${registered.id}`)}>
              Create ER visit
            </Button>
            <Button variant="neutral" onClick={() => navigate(`${PATIENTS_PATH}/${registered.id}`)}>
              View patient
            </Button>
            <Button
              variant="text"
              onClick={() => {
                setRegistered(null)
                setFormKey((k) => k + 1)
              }}
            >
              Register another
            </Button>
          </>
        }
      />
    )
  }

  return (
    <div className="flex min-h-full flex-col">
      <PageTitle
        compact
        title="Register new patient"
        subtitle="Create a patient file. Fields marked * are required."
      />
      <RegisterPatientForm
        key={formKey}
        onRegistered={setRegistered}
        onLeave={() => navigate(PATIENTS_PATH)}
        onOpenPatient={(id) => navigate(`${PATIENTS_PATH}/${id}`)}
      />
    </div>
  )
}
