import { useState } from 'react'
import { Alert, Button, FilterChip, PageTitle, TextInput } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import type { ForcedView } from '@/features/shared/dashboard/cardView'
import { useNow } from '@/hooks/useNow'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { formatTime } from '@/lib/dates'
import { possessive } from '../shared/caseText'
import { doctorListTimer } from '../shared/caseTimer'
import { CasesTable } from './CasesTable'
import { FILTERS, useAssignedCases, type AssignedCases } from './useAssignedCases'

type Banner = 'offline' | 'overdue'

/** Line above the table: sort order, the AI failed hint (Figma "Filtered: AI failed") or the search. */
function caption(list: AssignedCases): string {
  if (list.kind === 'loading') return 'Loading cases…'
  if (list.filter === 'ai-failed') return 'Filter: AI analysis failed · review the image manually'
  return 'Sorted by priority, then waiting time'
}

/**
 * Doctor › Assigned Cases (`/doctor/cases`). Figma: Default 4040:17525, with Overdue alert, Empty,
 * Loading, Could not load, Filtered: AI failed and Offline (see `docs/figma-index.md`).
 * Demo keys: L loading · E could not load · 0 empty · O offline · F next request fails ·
 * A show the overdue alert again.
 */
export function AssignedCasesPage() {
  const online = useOnlineStatus()
  const liveNow = useNow()
  const [forced, setForced] = useState<ForcedView>(null)
  const [dismissed, setDismissed] = useState<Set<Banner>>(new Set())
  const list = useAssignedCases(forced)

  const undismiss = (b: Banner) => setDismissed((d) => new Set([...d].filter((x) => x !== b)))
  const dismiss = (b: Banner) => () => setDismissed((d) => new Set(d).add(b))
  const toggle = (view: Exclude<ForcedView, null>) => setForced((v) => (v === view ? null : view))
  useDemoKeys({
    L: () => toggle('loading'),
    E: () => toggle('error'),
    '0': () => toggle('empty'),
    O: () => {
      undismiss('offline')
      useDemoStore.getState().toggleOffline()
    },
    F: () => useDemoStore.getState().armFailure(),
    A: () => undismiss('overdue'),
  })

  const retry = () => {
    setForced(null)
    list.refetch()
  }

  // Timers stop at the last data received while offline.
  const now = online || !list.updatedAt ? liveNow : list.updatedAt
  const asOf = list.updatedAt
    ? `Showing your cases as of ${formatTime(new Date(list.updatedAt).toISOString())}. `
    : ''
  const overdue = list.cases
    .map((c) => ({ c, timer: doctorListTimer({ ...c.visit, seenAt: c.seenAt }, now) }))
    .find(({ timer }) => timer?.state === 'overdue')
  const total = list.rows.length

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        title="Assigned Cases"
        subtitle="Cases assigned to you, sorted by priority and waiting time."
        actions={
          <Button
            variant="neutral"
            onClick={retry}
            loading={list.refreshing && list.kind === 'ready' && !forced}
          >
            Refresh
          </Button>
        }
      />

      {!online && !dismissed.has('offline') && (
        <Alert
          type="warning"
          prominent
          title="You are offline"
          actionLabel="Retry"
          onAction={retry}
          onDismiss={dismiss('offline')}
        >
          {asOf}Waiting times are not updating until you reconnect.
        </Alert>
      )}
      {online && list.kind === 'ready' && overdue && !dismissed.has('overdue') && (
        <Alert
          type="error"
          title={`${overdue.c.visit.patient.fullName} is overdue (${overdue.timer!.label.replace('Overdue ', '')})`}
          onDismiss={dismiss('overdue')}
        >
          {overdue.c.visit.priority === 'critical'
            ? 'Critical patients need immediate attention. '
            : 'The allowed waiting time has passed. '}
          Open {possessive(overdue.c.visit.patient.gender)} case first.
        </Alert>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TextInput
          type="search"
          aria-label="Search by patient or visit ID"
          placeholder="Search by patient or visit ID"
          value={list.search}
          onChange={(e) => list.setSearch(e.target.value)}
          className="w-[320px]"
        />
        <div role="group" aria-label="Filter cases" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const count = list.countOf(f.value)
            return (
              <FilterChip
                key={f.value}
                selected={list.filter === f.value}
                onClick={() => list.setFilter(f.value)}
              >
                {f.label}
                {count !== null && ` (${count})`}
              </FilterChip>
            )
          })}
        </div>
      </div>

      <section className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-gray-25 p-6">
        <div className="flex items-center justify-between gap-3 text-14-regular whitespace-nowrap">
          <p className="truncate text-gray-500">{caption(list)}</p>
          {list.kind === 'ready' && (
            <p className="text-14-medium text-gray-600">
              {total} {total === 1 ? 'case' : 'cases'}
            </p>
          )}
        </div>
        <CasesTable list={list} now={now} onRetry={retry} />
      </section>
    </div>
  )
}
