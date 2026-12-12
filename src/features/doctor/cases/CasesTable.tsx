import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Button, CaseHeader, CaseRow, EmptyState, SkeletonList } from '@/components/ui'
import { caseBadge, doctorPaths } from '../shared/caseText'
import { doctorListTimer } from '../shared/caseTimer'
import type { AssignedCases } from './useAssignedCases'

/** Table of Assigned Cases with its loading, error and empty states (Figma 4040:17525). */
export function CasesTable({
  list,
  now,
  onRetry,
}: {
  list: AssignedCases
  now: number
  onRetry: () => void
}) {
  return (
    <div role="table" aria-label="Assigned cases" className="flex flex-col gap-3">
      <CaseHeader />
      <Body list={list} now={now} onRetry={onRetry} />
    </div>
  )
}

const Center = ({ children }: { children: ReactNode }) => (
  <div className="flex justify-center py-12">{children}</div>
)

function Body({ list, now, onRetry }: { list: AssignedCases; now: number; onRetry: () => void }) {
  const navigate = useNavigate()
  if (list.kind === 'loading') return <SkeletonList rows={6} label="Loading cases…" />
  if (list.kind === 'error') {
    return (
      <Center>
        <EmptyState
          type="error"
          title="Could not load your cases"
          description="We could not reach the server. Check your connection and try again."
          action={<Button onClick={onRetry}>Retry</Button>}
        />
      </Center>
    )
  }
  if (list.cases.length === 0) {
    return (
      <Center>
        <EmptyState
          title="No cases assigned to you"
          description="New cases will appear here when the system assigns them to you."
        />
      </Center>
    )
  }
  if (list.rows.length === 0) {
    // Not drawn in Figma: same pattern as Imaging Requests.
    return (
      <Center>
        {list.search ? (
          <EmptyState
            type="no-results"
            title={`No cases match “${list.search}”`}
            description="Check the patient name or visit ID, or clear the search."
            action={
              <Button variant="neutral" onClick={() => list.setSearch('')}>
                Clear search
              </Button>
            }
          />
        ) : (
          <EmptyState
            type="no-results"
            title="No cases match this filter"
            action={
              <Button variant="neutral" onClick={() => list.setFilter('all')}>
                Show all cases
              </Button>
            }
          />
        )}
      </Center>
    )
  }
  return (
    <div>
      {list.rows.map((c) => (
        <CaseRow
          key={c.visit.id}
          patient={c.visit.patient.fullName}
          visit={`${c.visit.visitCode} · ${c.visit.patient.age} y`}
          complaint={c.visit.reasonForVisit}
          priority={c.visit.priority}
          timer={doctorListTimer({ ...c.visit, seenAt: c.seenAt }, now)}
          status={caseBadge(c)}
          actionLabel={c.stage === 'in-review' ? 'Continue' : 'Open case'}
          onOpen={() => navigate(doctorPaths.case(c.visit.id))}
        />
      ))}
    </div>
  )
}
