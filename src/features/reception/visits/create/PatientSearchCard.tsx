import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { getPatientList, queryKeys, type PatientListPage } from '@/api'
import { Button, EmptyState, SkeletonRow, TextInput } from '@/components/ui'
import { VisitCard } from '../shared/VisitCards'
import { patientMeta } from '../shared/visitText'

const SEARCH_DEBOUNCE_MS = 300
const MAX_RESULTS = 5

/**
 * "Find the patient" (Figma "Change patient (search)" 2550:49752). Patients with an open visit
 * are listed but cannot be selected — a patient cannot have two open visits.
 */
export function PatientSearchCard({ onSelect }: { onSelect: (patientId: string) => void }) {
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  useEffect(() => {
    const id = window.setTimeout(() => setQuery(search.trim()), SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(id)
  }, [search])

  const params = { search: query, pageSize: MAX_RESULTS }
  const results = useQuery({
    queryKey: queryKeys.patients.list(params),
    queryFn: () => getPatientList(params),
    enabled: !!query,
  })

  return (
    <VisitCard title="Find the patient" gap="gap-4">
      <TextInput
        type="search"
        autoFocus
        aria-label="Search patients"
        placeholder="Search patients"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {query && <Results query={query} results={results} onSelect={onSelect} />}
    </VisitCard>
  )
}

function Results({
  query,
  results,
  onSelect,
}: {
  query: string
  results: UseQueryResult<PatientListPage>
  onSelect: (patientId: string) => void
}) {
  if (results.isPending) {
    return (
      <div role="status">
        <span className="sr-only">Searching…</span>
        <SkeletonRow flush />
        <SkeletonRow flush />
      </div>
    )
  }
  if (results.isError) {
    return (
      <EmptyState
        type="error"
        className="w-full"
        title="Could not load patients"
        description="We could not reach the server. Check your connection and try again."
        action={<Button onClick={() => void results.refetch()}>Retry</Button>}
      />
    )
  }
  if (results.data.rows.length === 0) {
    return (
      <EmptyState
        type="no-results"
        className="w-full"
        title="Patient not found"
        description={`No patient matches “${query}”. Check the spelling or try the national ID or phone number. If the patient is new, register them.`}
      />
    )
  }
  return (
    <ul aria-label="Search results" className="flex flex-col">
      {results.data.rows.map((p) => (
        <li key={p.id} className="flex items-center gap-3 border-b border-gray-50 py-2.5">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="truncate text-14-semibold text-gray-800">{p.fullName}</p>
            <p className="truncate text-12-regular text-gray-500">{patientMeta(p)}</p>
          </div>
          {p.hasOpenVisit && (
            <span className="shrink-0 rounded-full bg-primary-50 px-2 py-0.5 text-12-medium text-primary-700">
              Has an open visit
            </span>
          )}
          <Button
            variant={p.hasOpenVisit ? 'neutral' : 'primary'}
            disabled={p.hasOpenVisit}
            onClick={() => onSelect(p.id)}
            aria-label={`Select ${p.fullName}`}
          >
            Select
          </Button>
        </li>
      ))}
    </ul>
  )
}
