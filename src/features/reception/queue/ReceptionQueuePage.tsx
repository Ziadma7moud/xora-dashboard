import { useNavigate } from 'react-router'
import { Button } from '@/components/ui'
import type { QueueEntry } from '@/api'
import { PriorityQueuePage } from '@/features/shared/queue/PriorityQueuePage'
import type { QueueVariant } from '@/features/shared/queue/queueVariant'
import { visitTimer } from '@/lib/visit'
import { overdueText } from './queueText'

const variant: QueueVariant = {
  subtitle:
    'Follow every active visit. Priority and waiting time are set by the system, not by Reception.',
  overdueText,
  readyNote:
    'Imaging and analysis are complete. Priority and the waiting timer are set by the system.',
  awaitingNote:
    'Waiting for the first doctor exam, imaging or analysis. Priority and the waiting timer are set by the system once the analysis is complete.',
  timer: visitTimer,
  exceededText: () => 'This patient needs immediate attention.',
  Actions,
}

/** Receptionist › Priority Queue (`/reception/queue`), Figma 2554:46854. */
export function ReceptionQueuePage() {
  return <PriorityQueuePage variant={variant} />
}

function Actions({ visit, patientId }: { visit: QueueEntry; patientId?: string }) {
  const navigate = useNavigate()
  return (
    <div className="flex flex-col gap-4">
      <Button
        variant="neutral"
        className="w-full"
        onClick={() => navigate(`/reception/visits/${visit.visitId}`)}
      >
        View visit details
      </Button>
      <Button
        variant="text"
        className="w-full"
        disabled={!patientId}
        onClick={() => navigate(`/reception/patients/${patientId}`)}
      >
        Open patient record
      </Button>
    </div>
  )
}
