import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, EmptyState, FilterChip, PageTitle, Pagination } from '@/components/ui'
import type { VisitFilter } from '@/api'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { PAGE_SIZE, useVisitList, type VisitListView } from './useVisitList'
import { VisitStatCards } from './VisitStatCards'
import { VisitTableHeader, VisitTableRow, VisitTableSkeleton } from './VisitTable'

export const CREATE_VISIT_PATH = '/reception/visits/new'

const chips: { value: VisitFilter; label: string }[] = [
  { value: 'all', label: 'All records' },
  { value: 'awaiting', label: 'Awaiting priority' },
  { value: 'ready', label: 'Ready for the doctor' },
  { value: 'completed-today', label: 'Completed today' },
]

/**
 * Receptionist › Emergency Visits (`/reception/visits`).
 * Default 2447:18832 · Loading 2548:47298 (demo key L).
 */
export function EmergencyVisitsPage() {
  const navigate = useNavigate()
  const [forcedLoading, setForcedLoading] = useState(false)
  const list = useVisitList(forcedLoading)

  useDemoKeys({
    L: () => setForcedLoading((v) => !v),
    O: () => useDemoStore.getState().toggleOffline(),
    F: () => useDemoStore.getState().armFailure(),
  })

  const { view } = list
  const counts = view.kind === 'ready' ? view.data.counts : null

  return (
    <div className="flex flex-col">
      <PageTitle
        compact
        title="Emergency Visits"
        subtitle="Every emergency visit and its queue status. Priority and waiting time are set by the system."
        actions={
          <Button
            size="action"
            className="w-[180px] text-14-semibold!"
            iconEnd={<ArrowRight className="size-4" aria-hidden />}
            onClick={() => navigate(CREATE_VISIT_PATH)}
          >
            Create ER visit
          </Button>
        }
      />

      <VisitStatCards view={list.stats} className="mt-9" />

      <section className="mt-4 flex flex-col gap-4 rounded-xl border border-gray-100 bg-gray-25 p-6">
        <div className="flex items-center gap-3 py-3">
          <div role="group" aria-label="Filter visits" className="flex items-center gap-3">
            {chips.map((chip) => (
              <FilterChip
                key={chip.value}
                selected={list.filter === chip.value}
                onClick={() => list.setFilter(chip.value)}
              >
                {chip.label}
                {counts && chip.value !== 'all' && ` (${counts[chip.value]})`}
              </FilterChip>
            ))}
          </div>
          <p className="ml-auto shrink-0 text-14-regular text-gray-500">Today</p>
        </div>

        <VisitTableBody
          view={view}
          onRetry={list.refetch}
          onView={(id) => navigate(`/reception/visits/${id}`)}
        />

        {view.kind === 'ready' && view.data.total > 0 && (
          <Pagination
            page={list.page}
            pageSize={PAGE_SIZE}
            total={view.data.total}
            onPageChange={list.setPage}
            itemLabel="visits"
          />
        )}
      </section>
    </div>
  )
}

function VisitTableBody({
  view,
  onRetry,
  onView,
}: {
  view: VisitListView
  onRetry: () => void
  onView: (visitId: string) => void
}) {
  if (view.kind === 'loading') return <VisitTableSkeleton rows={5} />
  if (view.kind === 'error') {
    return (
      <EmptyState
        type="error"
        className="w-full pt-4!"
        title="Could not load visits"
        description="We could not reach the server. Check your connection and try again."
        action={<Button onClick={onRetry}>Retry</Button>}
      />
    )
  }
  if (view.data.rows.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <VisitTableHeader />
        <EmptyState
          className="w-full"
          title="No patients waiting"
          description="New emergency visits appear here as soon as they are added to the queue."
        />
      </div>
    )
  }
  return (
    <div role="table" aria-label="Emergency visits" className="flex flex-col gap-4">
      <VisitTableHeader />
      {view.data.rows.map((visit) => (
        <VisitTableRow key={visit.id} visit={visit} onView={() => onView(visit.id)} />
      ))}
    </div>
  )
}
