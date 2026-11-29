import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router'
import { getPatient, getPatientRecord, queryKeys } from '@/api'
import { Alert, Button, PageTitle, Stepper } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { toast } from '@/store/toastStore'
import { FormActionBar } from '../../patients/shared/FormCard'
import { ConfirmVisitDialog, DiscardVisitDialog } from './CreateVisitDialogs'
import { PatientStep } from './PatientStep'
import { ReviewStep } from './ReviewStep'
import { useCreateVisit } from './useCreateVisit'
import { VisitDetailsStep } from './VisitDetailsStep'
import { visitDetailsSchema, type VisitDetailsValues } from './visitDetailsSchema'
import { VisitResultCard } from './VisitResultCard'

const STEPS = ['Patient', 'Visit details', 'Review & confirm']
const VISITS_PATH = '/reception/visits'
/** Seeded patient with an open visit (Mona Said, ER-2026-00418) — demo key Q. */
const DEMO_OPEN_VISIT_PATIENT = 'PT-004182'

type Step = 1 | 2 | 3

/**
 * Receptionist › Create ER visit (`/reception/visits/new?patient=`), starting from 2548:47473.
 * Every state from docs/figma-index.md "Create ER visit" is reachable here; demo keys:
 * E validation · F failure (press twice: queue not updated) · Q patient already has an open visit · O offline.
 */
export function CreateVisitPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [step, setStep] = useState<Step>(1)
  const [patientId, setPatientId] = useState<string | null>(params.get('patient'))
  const [confirmed, setConfirmed] = useState(false)
  const [dismissed, setDismissed] = useState({ intro: false, note: false, openVisit: false })
  const [discardOpen, setDiscardOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const form = useForm<VisitDetailsValues>({
    resolver: zodResolver(visitDetailsSchema),
    defaultValues: { complaint: '' },
    mode: 'onTouched',
  })
  const complaint = useWatch({ control: form.control, name: 'complaint' })

  const patient = useQuery({
    queryKey: queryKeys.patients.detail(patientId ?? ''),
    queryFn: () => getPatient(patientId!),
    enabled: !!patientId,
  })
  const record = useQuery({
    queryKey: queryKeys.patients.record(patientId ?? ''),
    queryFn: () => getPatientRecord(patientId!),
    enabled: !!patientId,
  })
  const selected = patientId ? (patient.data ?? null) : null
  const openVisit = record.data?.activeVisit ?? null

  const flow = useCreateVisit({
    // The server found an open visit (e.g. created at another desk): back to step 1 with the alert.
    onOpenVisit: () => {
      setStep(1)
      setDismissed((d) => ({ ...d, openVisit: false }))
    },
  })

  const choosePatient = (id: string | null) => {
    setPatientId(id)
    setConfirmed(false)
    setDismissed((d) => ({ ...d, openVisit: false }))
    setStep(1)
  }
  const leave = () => navigate(VISITS_PATH)
  // "Cancel with unsaved details" (2549:49344) only once a reason for visit was typed.
  const cancel = () => (complaint.trim() ? setDiscardOpen(true) : leave())
  const submit = () => {
    setConfirmOpen(false)
    if (selected) flow.create({ patientId: selected.id, complaint })
  }

  useDemoKeys({
    E: () => step === 2 && void form.trigger('complaint'),
    F: () => {
      const demo = useDemoStore.getState()
      if (demo.failNext) {
        useDemoStore.setState({ failNext: false })
        demo.armQueueFailure()
        toast({ type: 'info', title: 'Demo: the queue update will fail' })
      } else {
        demo.armFailure()
        toast({ type: 'info', title: 'Demo: the next request will fail' })
      }
    },
    Q: () => choosePatient(DEMO_OPEN_VISIT_PATIENT),
    O: () => useDemoStore.getState().toggleOffline(),
  })

  if (flow.result && selected) {
    return (
      <div className="flex min-h-full flex-col">
        <Title />
        <VisitResultCard
          result={flow.result}
          patient={selected}
          retrying={flow.retryingQueue}
          onRetryQueue={flow.retryQueue}
          onViewVisit={() => navigate(`${VISITS_PATH}/${flow.result!.visit.id}`)}
          onOpenQueue={() => navigate('/reception/queue')}
          onBackToPatients={() => navigate('/reception/patients')}
        />
      </div>
    )
  }

  const complaintError = !!form.formState.errors.complaint
  const canContinue =
    step === 1 ? !!selected && confirmed && !!record.data && !openVisit : !complaintError

  return (
    <div className="flex min-h-full flex-col">
      <Title />
      <div className="mt-12 flex flex-1 flex-col gap-4">
        <Stepper steps={STEPS} current={step} className="w-[640px] max-w-full" />

        {step === 1 && selected && openVisit && !dismissed.openVisit && (
          <Alert
            type="error"
            prominent
            title={`${selected.name} already has an open visit`}
            actionLabel="View visit"
            onAction={() => navigate(`${VISITS_PATH}/${openVisit.id}`)}
            onDismiss={() => setDismissed((d) => ({ ...d, openVisit: true }))}
            className="px-6"
          >
            Visit {openVisit.id} is still in the queue. A patient cannot have two open visits.
          </Alert>
        )}
        {step === 1 && selected && !openVisit && !dismissed.intro && (
          <Alert
            title="Creating a new visit for an existing patient"
            onDismiss={() => setDismissed((d) => ({ ...d, intro: true }))}
            className="px-6 py-4"
          >
            Check the details below so the visit is linked to the right patient record.
          </Alert>
        )}
        {step === 3 && flow.failed && (
          <Alert
            type="error"
            prominent
            title="Could not create the visit"
            actionLabel="Retry"
            onAction={submit}
            onDismiss={flow.dismissFailure}
            className="px-6 py-4"
          >
            Nothing was saved and the patient was not added to the queue. Check your connection and
            try again.
          </Alert>
        )}

        {step === 1 || !selected ? (
          <PatientStep
            patient={selected}
            loading={!!patientId && patient.isPending}
            confirmed={confirmed}
            onConfirmedChange={setConfirmed}
            onSelect={choosePatient}
            onChange={() => choosePatient(null)}
            onRegister={() => navigate('/reception/patients/new')}
          />
        ) : step === 2 ? (
          <VisitDetailsStep
            form={form}
            patient={selected}
            noteDismissed={dismissed.note}
            onDismissNote={() => setDismissed((d) => ({ ...d, note: true }))}
          />
        ) : (
          <ReviewStep
            patient={selected}
            complaint={complaint.trim()}
            onChangePatient={() => choosePatient(null)}
            onEditDetails={() => setStep(2)}
          />
        )}

        <FormActionBar className="mt-auto px-6 py-4">
          <p className="min-w-0 flex-1 text-12-regular text-gray-500">Step {step} of 3</p>
          {step > 1 && (
            <Button variant="neutral" onClick={() => setStep((s) => (s - 1) as Step)}>
              Back
            </Button>
          )}
          <Button variant="text" onClick={cancel}>
            Cancel
          </Button>
          {step === 3 ? (
            <Button onClick={() => setConfirmOpen(true)}>Create visit</Button>
          ) : (
            <Button
              disabled={!canContinue}
              onClick={() =>
                step === 1
                  ? setStep(2)
                  : void form.trigger('complaint').then((ok) => ok && setStep(3))
              }
            >
              Continue
            </Button>
          )}
        </FormActionBar>
      </div>

      {selected && (
        <ConfirmVisitDialog
          open={confirmOpen}
          creating={flow.creating}
          patient={selected}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={submit}
        />
      )}
      <DiscardVisitDialog
        open={discardOpen}
        onKeepEditing={() => setDiscardOpen(false)}
        onDiscard={leave}
      />
    </div>
  )
}

function Title() {
  return (
    <PageTitle
      compact
      title="Emergency Visits"
      subtitle="Every emergency visit and its queue status. Priority and waiting time are set by the system."
    />
  )
}
