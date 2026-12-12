import { useNavigate } from 'react-router'
import type { QueueEntry } from '@/api'
import { Button } from '@/components/ui'
import { useCurrentUser } from '@/features/shared/profile/useCurrentUser'
import { PriorityQueuePage } from '@/features/shared/queue/PriorityQueuePage'
import type { QueueVariant } from '@/features/shared/queue/queueVariant'
import { doctorPaths } from '../shared/caseText'
import { CompletedAlert } from '../shared/CompletedAlert'
import { doctorTimer } from '../shared/caseTimer'
import { queueOverdue } from '../shared/overdue'
import { useTakeCase } from '../shared/useTakeCase'

const variant: QueueVariant = {
  subtitle: 'Patients waiting for a doctor. Priority and waiting time are set by the system.',
  overdueText: queueOverdue,
  readyNote: 'X-ray and AI analysis are complete. Review in priority order.',
  // Figma names only the X-ray and the AI: a new visit waits for the first exam before them.
  awaitingNote:
    'Waiting for the first exam, X-ray or AI analysis. They move to “Ready for the doctor” when complete.',
  timer: doctorTimer,
  exceededText: (visit) =>
    `${visit.priority === 'critical' ? 'Critical patients need' : 'This patient needs'} immediate attention. Open the case now.`,
  Actions,
}

/** Doctor › Priority Queue (`/doctor/queue`), Figma 4039:16750. */
export function DoctorQueuePage() {
  return <PriorityQueuePage variant={variant} notice={<CompletedAlert page="queue" />} />
}

function Actions({ visit }: { visit: QueueEntry }) {
  const navigate = useNavigate()
  const { data: user } = useCurrentUser()
  const take = useTakeCase(() =>
    navigate(doctorPaths.case(visit.visitId, visit.priority ? 'xray' : '')),
  )
  const free = !visit.assignedDoctor || visit.assignedDoctor === user?.name
  const startable = ['registered', 'waiting_doctor', 'called'].includes(visit.status)
  return (
    <div className="flex flex-col gap-4">
      <Button
        variant="neutral"
        className="w-full"
        onClick={() => navigate(doctorPaths.case(visit.visitId))}
      >
        Open case
      </Button>
      <Button
        variant="text"
        className="w-full"
        disabled={!free || !startable}
        loading={take.isPending}
        onClick={() => take.mutate({ id: visit.visitId, status: visit.status })}
      >
        Start review
      </Button>
    </div>
  )
}
