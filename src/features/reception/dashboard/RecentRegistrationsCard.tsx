import { CircleCheck, TriangleAlert, Users } from 'lucide-react'
import { Link } from 'react-router'
import { Button, EmptyState, SkeletonRow } from '@/components/ui'
import { formatTime } from '@/lib/dates'
import type { PatientSummary } from '@/types/models'
import { DashboardCard } from '@/features/shared/dashboard/DashboardCard'
import type { CardView } from '@/features/shared/dashboard/cardView'

/** Same columns for header and rows: ID · name (grows) · time · record · action. */
const columns =
  'grid grid-cols-[78px_minmax(92px,1fr)_50px_140px_66px] items-center gap-3 pr-1 pl-3'

/** "Recent registrations" — the 4 newest patients (Figma 2407:21944). */
export function RecentRegistrationsCard({
  view,
  onRetry,
}: {
  view: CardView<PatientSummary[]>
  onRetry: () => void
}) {
  const showTable = view.kind === 'loading' || (view.kind === 'ready' && view.data.length > 0)
  return (
    <DashboardCard
      icon={Users}
      title="Recent registrations"
      link={{ label: 'View all patients', to: '/reception/patients' }}
      className={showTable ? 'gap-6' : 'min-h-[374px] gap-6'}
    >
      {view.kind === 'error' ? (
        <EmptyState
          type="error"
          className="w-full"
          title="Unable to load registrations"
          description="We couldn't retrieve recent patient registrations. Please try again."
          action={<Button onClick={onRetry}>Retry</Button>}
        />
      ) : !showTable ? (
        <EmptyState
          className="w-full"
          title="No recent registrations"
          description="New patient registrations will appear here as soon as they are added to the system."
        />
      ) : (
        <div role="table" aria-label="Recent registrations" className="flex flex-col gap-4">
          <div
            role="row"
            className={`${columns} rounded-lg bg-primary-25 py-2 text-14-semibold text-primary-600`}
          >
            <span role="columnheader">Patient ID</span>
            <span role="columnheader">Patient name</span>
            <span role="columnheader">Time</span>
            <span role="columnheader">Record</span>
            <span role="columnheader" className="whitespace-nowrap">
              Action
            </span>
          </div>
          {view.kind === 'loading' ? (
            <div role="status" className="flex flex-col gap-1">
              <span className="sr-only">Loading recent registrations…</span>
              {Array.from({ length: 4 }, (_, i) => (
                <SkeletonRow key={i} />
              ))}
            </div>
          ) : (
            view.data.map((p) => <RegistrationRow key={p.id} patient={p} />)
          )}
        </div>
      )}
    </DashboardCard>
  )
}

function RegistrationRow({ patient }: { patient: PatientSummary }) {
  const complete = !patient.isIncomplete
  return (
    <div role="row" className={`${columns} border-b border-gray-50 py-[5px]`}>
      <span role="cell" className="text-14-medium text-gray-700">
        {patient.patientCode}
      </span>
      <span role="cell" className="truncate text-14-semibold text-gray-800">
        {patient.fullName}
      </span>
      <span role="cell" className="text-14-regular text-gray-700">
        {formatTime(patient.createdAt)}
      </span>
      <span role="cell" className="flex">
        {complete ? (
          <span className="inline-flex w-[140px] items-center gap-1 rounded-full bg-green-50 px-2 py-[3px] text-12-medium whitespace-nowrap text-green-700">
            <CircleCheck className="size-3" aria-hidden />
            Record complete
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-warning-100 px-2 py-[3px] text-12-medium whitespace-nowrap text-warning-800">
            <TriangleAlert className="size-3" aria-hidden />
            Record incomplete
          </span>
        )}
      </span>
      <span role="cell">
        <Link
          to={`/reception/patients/${patient.id}`}
          aria-label={`View details of ${patient.fullName}`}
          className="flex h-7 w-[66px] items-center justify-center rounded-lg border border-gray-100 text-10-regular whitespace-nowrap text-primary-600 hover:bg-primary-25"
        >
          View Details
        </Link>
      </span>
    </div>
  )
}
