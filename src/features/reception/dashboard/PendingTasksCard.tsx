import { CircleAlert } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Button, SkeletonRow } from '@/components/ui'
import type { PendingTask } from '@/api'
import { DashboardCard } from '@/features/shared/dashboard/DashboardCard'
import type { CardView } from '@/features/shared/dashboard/cardView'

/** "Pending tasks" — patient records with missing details (Figma 2425:22693). */
export function PendingTasksCard({ view }: { view: CardView<PendingTask[]> }) {
  const navigate = useNavigate()
  const hasTasks = view.kind === 'ready' && view.data.length > 0
  return (
    <DashboardCard
      icon={CircleAlert}
      title="Pending tasks"
      className={hasTasks ? 'gap-3' : 'gap-2.5'}
    >
      {view.kind === 'loading' ? (
        <div role="status" className="flex flex-col gap-1">
          <span className="sr-only">Loading pending tasks…</span>
          <SkeletonRow flush />
          <SkeletonRow flush />
        </div>
      ) : view.kind === 'error' ? (
        <p className="text-14-regular text-gray-500">Pending tasks are unavailable right now.</p>
      ) : !hasTasks ? (
        <p className="max-w-[338px] text-16-regular text-gray-500">
          No pending tasks. Incomplete records will appear here.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {view.data.map(({ patient, missing }) => (
            <li key={patient.id} className="flex items-center gap-3 border-b border-gray-50 py-2">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-warning-100 text-warning-800">
                <CircleAlert className="size-4" aria-hidden />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-px">
                <p className="truncate text-14-semibold text-gray-800">{patient.fullName}</p>
                <p className="truncate text-12-regular text-gray-500">{missing} is missing</p>
              </div>
              <Button
                variant="text"
                aria-label={`Complete ${patient.fullName}'s record`}
                onClick={() => navigate(`/reception/patients/${patient.id}`)}
              >
                Complete
              </Button>
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  )
}
