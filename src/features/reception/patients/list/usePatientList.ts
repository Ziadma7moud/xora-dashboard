import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  getPatientList,
  getPatientStats,
  queryKeys,
  type PatientFilter,
  type PatientListPage,
  type PatientStats,
} from '@/api'

/** Rows per page — the Figma list shows five (2447:16228). */
export const PAGE_SIZE = 5

/** Demo override (keys L / E / 0) applied on top of the real query state. */
export type ForcedView = 'loading' | 'error' | 'empty' | null

const FILTERS: PatientFilter[] = ['all', 'incomplete', 'in-queue', 'visited-today']
const SEARCH_DEBOUNCE_MS = 300
const EMPTY_STATS: PatientStats = {
  total: 0,
  registeredToday: 0,
  todaySince: null,
  incomplete: 0,
}

export type ListView =
  { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; data: PatientListPage }

/** Debounced copy of `value`, so typing does not fire a request per keystroke. */
function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), ms)
    return () => window.clearTimeout(id)
  }, [value, ms])
  return debounced
}

/**
 * Patient list state. Search text, filter and page live in the URL (`?q=&filter=&page=`) so the
 * browser back button and shared links keep them.
 */
export function usePatientList({ withStats, forced }: { withStats: boolean; forced: ForcedView }) {
  const [params, setParams] = useSearchParams()
  const search = params.get('q') ?? ''
  const rawFilter = params.get('filter') as PatientFilter | null
  const filter = rawFilter && FILTERS.includes(rawFilter) ? rawFilter : 'all'
  const page = Math.max(1, Number(params.get('page')) || 1)
  const debouncedSearch = useDebounced(search.trim(), SEARCH_DEBOUNCE_MS)

  const listParams = { search: debouncedSearch, filter, page, pageSize: PAGE_SIZE }
  const list = useQuery({
    queryKey: queryKeys.patients.list(listParams),
    queryFn: () => getPatientList(listParams),
    // Paging keeps the current rows on screen; a new search or filter shows the loading rows.
    placeholderData: (previous, previousQuery) => {
      const prev = previousQuery?.queryKey[2] as typeof listParams | undefined
      return prev && prev.search === debouncedSearch && prev.filter === filter
        ? keepPreviousData(previous)
        : undefined
    },
  })
  const stats = useQuery({
    queryKey: queryKeys.patients.stats(),
    queryFn: getPatientStats,
    enabled: withStats,
  })

  /** Updates URL params; any change other than the page goes back to page 1. */
  const update = (next: Partial<{ q: string; filter: PatientFilter; page: number }>) =>
    setParams(
      (current) => {
        const p = new URLSearchParams(current)
        if (next.q !== undefined) p.set('q', next.q)
        if (next.filter !== undefined) p.set('filter', next.filter)
        if (next.page !== undefined) p.set('page', String(next.page))
        else p.delete('page')
        for (const [key, value] of [...p]) if (!value || value === 'all') p.delete(key)
        return p
      },
      { replace: true },
    )

  let view: ListView
  if (forced === 'loading') view = { kind: 'loading' }
  else if (forced === 'error') view = { kind: 'error' }
  else if (forced === 'empty') view = { kind: 'ready', data: { rows: [], total: 0 } }
  else if (list.data) view = { kind: 'ready', data: list.data }
  else if (list.isError) view = { kind: 'error' }
  else view = { kind: 'loading' }

  const statsView: { kind: 'loading' } | { kind: 'ready'; data: PatientStats } =
    forced === 'loading' || (!stats.data && stats.isPending && forced !== 'error')
      ? { kind: 'loading' }
      : {
          kind: 'ready',
          data:
            forced === 'empty' || forced === 'error' ? EMPTY_STATS : (stats.data ?? EMPTY_STATS),
        }

  return {
    search,
    /** The search text the visible results belong to (after the debounce). */
    searchedFor: debouncedSearch,
    filter,
    page,
    setSearch: (q: string) => update({ q }),
    setFilter: (f: PatientFilter) => update({ filter: f }),
    setPage: (p: number) => update({ page: p }),
    view,
    stats: statsView,
    /** Last total received, kept on screen while the list loads or fails (2481:23926, 2481:24821). */
    lastTotal: forced === 'empty' ? 0 : stats.data?.total,
    /** A read failed with nothing cached to fall back on. */
    failed:
      forced === 'error' ||
      (list.isError && !list.data) ||
      (withStats && stats.isError && !stats.data),
    lastUpdatedAt: Math.max(list.dataUpdatedAt, stats.dataUpdatedAt),
    refetch: () => {
      void list.refetch()
      if (withStats) void stats.refetch()
    },
  }
}
