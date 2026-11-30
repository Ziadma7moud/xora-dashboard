import { CircleCheck } from 'lucide-react'
import { Button, PendingTag } from '@/components/ui'
import type { Patient, Visit } from '@/types/models'
import { pronouns } from '../shared/visitText'

type VisitResultCardProps = {
  visit: Visit
  patient: Patient
  onViewVisit: () => void
  onOpenQueue: () => void
  onBackToPatients: () => void
}

/**
 * Replaces the flow once "Confirm visit" finishes: Visit created (2548:48376). 600px card, its top
 * at y=328 in the 1024px frame. The API queues the patient while creating the visit, so the
 * "queue not updated" frame (2549:48506) cannot happen.
 */
export function VisitResultCard(props: VisitResultCardProps) {
  const { visit, patient } = props
  const { subject } = pronouns(patient.gender)

  return (
    <div className="flex justify-center pt-[139px]">
      <section
        role="status"
        className="flex min-h-[370px] w-[600px] flex-col items-center justify-center gap-4 rounded-xl border border-gray-50 bg-gray-25 p-8 text-center"
      >
        <div
          aria-hidden
          className="flex size-14 items-center justify-center rounded-full bg-green-50 text-green-600"
        >
          <CircleCheck className="size-8" strokeWidth={1.5} />
        </div>

        <h1 className="text-24-semibold text-gray-800">Visit created</h1>
        <p className="text-14-regular text-gray-500">
          {visit.visitCode} was created for {patient.fullName} ({patient.patientCode}) and {subject}{' '}
          was added to the doctor queue for a first exam.
        </p>
        <div className="flex items-center gap-2">
          <PendingTag size="medium" label="Waiting for first exam" className="text-12-medium!" />
          <PendingTag size="medium" />
          <PendingTag size="medium" type="timer" />
        </div>
        <p className="text-12-regular text-gray-500">
          Priority and the waiting timer are set by the system after the AI analysis of an X-ray the
          doctor orders. You can follow the patient’s status in the priority queue.
        </p>
        <div className="flex items-start justify-center gap-3">
          <Button onClick={props.onViewVisit}>View visit details</Button>
          <Button variant="neutral" onClick={props.onOpenQueue}>
            Go to priority queue
          </Button>
          <Button variant="text" onClick={props.onBackToPatients}>
            Back to patients
          </Button>
        </div>
      </section>
    </div>
  )
}
