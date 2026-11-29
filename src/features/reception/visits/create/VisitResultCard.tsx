import { CircleCheck, TriangleAlert } from 'lucide-react'
import { Button, PendingTag } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { Patient } from '@/types/models'
import { pronouns } from '../shared/visitText'
import type { CreateResult } from './useCreateVisit'

type VisitResultCardProps = {
  result: CreateResult
  patient: Patient
  retrying: boolean
  onRetryQueue: () => void
  onViewVisit: () => void
  onOpenQueue: () => void
  onBackToPatients: () => void
}

/**
 * Replaces the flow once "Confirm visit" finishes: Visit created (2548:48376) or Visit created,
 * queue not updated (2549:48506). 600px card, its top at y=328 in the 1024px frame.
 */
export function VisitResultCard(props: VisitResultCardProps) {
  const { result, patient } = props
  const { subject } = pronouns(patient.sex)
  const queued = result.queued

  return (
    <div className="flex justify-center pt-[139px]">
      <section
        role="status"
        className={cn(
          'flex min-h-[370px] w-[600px] flex-col items-center justify-center gap-4 rounded-xl border bg-gray-25 p-8 text-center',
          queued ? 'border-gray-50' : 'border-warning-400',
        )}
      >
        <div
          aria-hidden
          className={cn(
            'flex size-14 items-center justify-center rounded-full',
            queued ? 'bg-green-50 text-green-600' : 'bg-warning-100 text-warning-800',
          )}
        >
          {queued ? (
            <CircleCheck className="size-8" strokeWidth={1.5} />
          ) : (
            <TriangleAlert className="size-8" strokeWidth={1.5} />
          )}
        </div>

        {queued ? (
          <>
            <h1 className="text-24-semibold text-gray-800">Visit created</h1>
            <p className="text-14-regular text-gray-500">
              {result.visit.id} was created for {patient.name} ({patient.id}) and {subject} was
              added to the queue as awaiting priority.
            </p>
            <div className="flex items-center gap-2">
              <PendingTag size="medium" label="Imaging Pending" className="text-12-medium!" />
              <PendingTag size="medium" />
              <PendingTag size="medium" type="timer" />
            </div>
            <p className="text-12-regular text-gray-500">
              Priority and the waiting timer are set by the system after assessment, following the
              project’s priority rules. You can follow the patient’s status in the priority queue.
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
          </>
        ) : (
          <>
            <h1 className="text-24-semibold text-gray-800">
              Visit created, but the queue was not updated
            </h1>
            <p className="text-14-regular text-gray-500">
              {result.visit.id} was saved, but {patient.name} was not added to the queue yet. Retry
              now so {subject} is seen in order.
            </p>
            <div className="flex items-start justify-center gap-3">
              <Button loading={props.retrying} onClick={props.onRetryQueue}>
                Retry adding to queue
              </Button>
              <Button variant="neutral" disabled={props.retrying} onClick={props.onViewVisit}>
                View visit details
              </Button>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
