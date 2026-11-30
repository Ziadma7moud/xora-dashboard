import { useEffect, useRef } from 'react'
import {
  Button,
  EmptyState,
  FilterChip,
  Pagination,
  PatientTableHeader,
  PatientTableRow,
  SkeletonRow,
  TextInput,
} from '@/components/ui'
import type { PatientFilter, PatientListRow } from '@/api'
import { cn } from '@/lib/cn'
import { dayLabel } from '@/lib/dates'
import { formatPhone, GENDER_LABEL } from '@/lib/patientRecord'
import { PAGE_SIZE, type ListView } from './usePatientList'

const chips: { value: PatientFilter; label: string }[] = [
  { value: 'all', label: 'All records' },
  { value: 'incomplete', label: 'Record incomplete' },
  { value: 'in-queue', label: 'In active queue' },
  { value: 'visited-today', label: 'Visited today' },
]

type PatientTableCardProps = {
  /** `search` = "Patient Management / Search": search field in the toolbar, counts read "results". */
  mode: 'default' | 'search'
  search: string
  searchedFor: string
  onSearchChange: (value: string) => void
  filter: PatientFilter
  onFilterChange: (filter: PatientFilter) => void
  page: number
  onPageChange: (page: number) => void
  view: ListView
  /** Last known total, shown while the list loads or fails (Figma "Patient list / Loading", "load error"). */
  knownTotal?: number
  onRetry: () => void
  onRegister: () => void
  onView: (patientId: string) => void
}

/** Toolbar + patient table + pagination card (Figma 2447:16228 / Search 2484:26399). */
export function PatientTableCard(props: PatientTableCardProps) {
  const { mode, view } = props
  const isSearch = mode === 'search'
  const noun = (n: number) =>
    isSearch ? `${n} result${n === 1 ? '' : 's'}` : `${n} patient${n === 1 ? '' : 's'}`

  let count: string | null = null
  if (view.kind === 'ready') count = noun(view.data.total)
  else if (!isSearch && props.knownTotal !== undefined) count = noun(props.knownTotal)
  else if (view.kind === 'loading') count = 'Loading...'

  const rows = view.kind === 'ready' ? view.data.rows : []
  const total = view.kind === 'ready' ? view.data.total : 0

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-gray-100 bg-gray-25 p-6">
      <div className="flex flex-col gap-6">
        <div className={cn('flex flex-wrap items-center gap-3 py-3', isSearch && 'pr-6')}>
          {isSearch && <SearchField value={props.search} onChange={props.onSearchChange} />}
          <div role="group" aria-label="Filter patients" className="flex items-center gap-3">
            {chips.map((chip) => (
              <FilterChip
                key={chip.value}
                selected={props.filter === chip.value}
                onClick={() => props.onFilterChange(chip.value)}
              >
                {chip.label}
              </FilterChip>
            ))}
          </div>
          {count && (
            <p
              aria-live="polite"
              className="ml-auto shrink-0 text-16-regular whitespace-nowrap text-gray-500"
            >
              {count}
            </p>
          )}
        </div>

        <TableBody {...props} rows={rows} total={total} />
      </div>

      {view.kind === 'ready' && total > 0 && (
        <Pagination
          page={props.page}
          pageSize={PAGE_SIZE}
          total={total}
          onPageChange={props.onPageChange}
          itemLabel={isSearch ? 'results' : 'patients'}
          className="px-3!"
        />
      )}
    </section>
  )
}

/** The field inside the Search toolbar; focused on arrival from the header search. */
function SearchField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => ref.current?.focus(), [])
  return (
    <TextInput
      ref={ref}
      type="search"
      aria-label="Search patients"
      placeholder="Search patients"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="max-w-[291px] min-w-[180px] flex-1"
    />
  )
}

function TableBody({
  mode,
  view,
  rows,
  total,
  searchedFor,
  filter,
  onRetry,
  onRegister,
  onView,
}: PatientTableCardProps & { rows: PatientListRow[]; total: number }) {
  const isSearch = mode === 'search'

  if (view.kind === 'error') {
    return (
      <EmptyState
        type="error"
        className="w-full pt-4!"
        title="Could not load patients"
        description="We could not reach the server. Check your connection and try again."
        action={<Button onClick={onRetry}>Retry</Button>}
      />
    )
  }

  if (view.kind === 'loading') {
    return (
      <div role="status" className="flex flex-col gap-4">
        <span className="sr-only">Loading patients…</span>
        {!isSearch && <PatientTableHeader />}
        <div className={cn('flex flex-col', !isSearch && 'gap-3')}>
          {Array.from({ length: isSearch ? 6 : PAGE_SIZE }, (_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (total === 0) {
    // A search or filter that matched nothing, vs. a hospital with no patients yet.
    if (searchedFor || filter !== 'all') {
      return (
        <EmptyState
          type="no-results"
          className="w-full pt-4!"
          title="Patient not found"
          description={
            searchedFor
              ? `No patient matches “${searchedFor}”. Check the spelling or try the national ID or phone number. If the patient is new, register them.`
              : 'No patient matches this filter.'
          }
          action={
            <Button variant="neutral" onClick={onRegister}>
              Register new patient
            </Button>
          }
        />
      )
    }
    return (
      <div className="flex flex-col gap-4">
        {isSearch && <PatientTableHeader />}
        <EmptyState
          className={cn('w-full', !isSearch && 'pt-4!')}
          title="No patients registered yet"
          description="Register the first patient to start a record."
          action={
            <Button className={cn(!isSearch && 'mt-8')} onClick={onRegister}>
              Register new patient
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div role="table" aria-label="Patients" className="flex flex-col gap-4">
      <PatientTableHeader />
      {rows.map((p) => (
        <PatientTableRow
          key={p.id}
          name={p.fullName}
          patientId={p.patientCode}
          ageSex={`${p.age} · ${GENDER_LABEL[p.gender]}`}
          phone={formatPhone(p.phone) || '—'}
          lastVisit={p.lastVisitAt ? dayLabel(p.lastVisitAt) : '—'}
          recordComplete={!p.isIncomplete}
          onView={() => onView(p.id)}
        />
      ))}
    </div>
  )
}
