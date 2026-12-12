import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { getMyCases, queryKeys, type CaseStage, type MyCase } from '@/api'
import type { ForcedView } from '@/features/shared/dashboard/cardView'
import { useCurrentUser } from '@/features/shared/profile/useCurrentUser'

export type CaseFilter = 'all' | CaseStage

export const FILTERS: { value: CaseFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'ready', label: 'Ready' },
  { value: 'ai-processing', label: 'AI processing' },
  { value: 'ai-failed', label: 'AI failed' },
  { value: 'no-xray', label: 'No X-ray' },
  { value: 'in-review', label: 'In review' },
]

function matches({ visit }: MyCase, search: string) {
  const q = search.trim().toLowerCase()
  return [visit.patient.fullName, visit.visitCode].some((text) => text.toLowerCase().includes(q))
}

/** Assigned Cases state. Search and filter live in the URL (`?q=&filter=`). */
export function useAssignedCases(forced: ForcedView) {
  const [params, setParams] = useSearchParams()
  const { data: user } = useCurrentUser()
  const name = user?.name ?? ''
  const query = useQuery({
    queryKey: queryKeys.doctor.cases(name),
    queryFn: () => getMyCases(name),
    enabled: !!name,
  })

  const rawFilter = params.get('filter')
  const filter = FILTERS.find((f) => f.value === rawFilter)?.value ?? 'all'
  const search = params.get('q') ?? ''

  const update = (key: 'q' | 'filter', value: string) =>
    setParams(
      (current) => {
        const p = new URLSearchParams(current)
        if (!value || value === 'all') p.delete(key)
        else p.set(key, value)
        return p
      },
      { replace: true },
    )

  const cases = forced === 'empty' ? [] : query.data
  const inFilter = (f: CaseFilter) => (cases ?? []).filter((c) => f === 'all' || c.stage === f)
  let kind: 'loading' | 'error' | 'ready' = 'ready'
  if (forced === 'loading' || forced === 'error') kind = forced
  else if (!cases) kind = query.isError ? 'error' : 'loading'

  return {
    kind,
    cases: cases ?? [],
    rows: inFilter(filter).filter((c) => matches(c, search)),
    /** `null` until the first answer, so the chips do not claim 0 cases. */
    countOf: (f: CaseFilter) => (cases ? inFilter(f).length : null),
    filter,
    setFilter: (f: CaseFilter) => update('filter', f),
    search,
    setSearch: (q: string) => update('q', q),
    updatedAt: query.dataUpdatedAt,
    refreshing: query.isFetching,
    refetch: () => void query.refetch(),
  }
}

export type AssignedCases = ReturnType<typeof useAssignedCases>
