import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { getImagingRequests, queryKeys, type ImagingFilter, type ImagingRequestList } from '@/api'

/** Demo override (keys L / E / 0). */
export type ForcedView = 'loading' | 'error' | 'empty' | null

export type RequestsView =
  | { kind: 'loading'; counts?: ImagingRequestList['counts'] }
  | { kind: 'error' }
  | { kind: 'ready'; data: ImagingRequestList }

export const FILTERS: ImagingFilter[] = ['all', 'critical', 'urgent', 'normal', 'ai-failed']
const SEARCH_DEBOUNCE_MS = 300
const EMPTY: ImagingRequestList = {
  rows: [],
  counts: { all: 0, critical: 0, urgent: 0, normal: 0, 'ai-failed': 0 },
}

function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), ms)
    return () => window.clearTimeout(id)
  }, [value, ms])
  return debounced
}

/** Imaging Requests state. Search and filter live in the URL (`?q=&filter=`). */
export function useImagingRequests(forced: ForcedView) {
  const [params, setParams] = useSearchParams()
  const search = params.get('q') ?? ''
  const rawFilter = params.get('filter') as ImagingFilter | null
  const filter = rawFilter && FILTERS.includes(rawFilter) ? rawFilter : 'all'
  const debouncedSearch = useDebounced(search.trim(), SEARCH_DEBOUNCE_MS)

  const listParams = { search: debouncedSearch, filter }
  const query = useQuery({
    queryKey: queryKeys.imaging.list(listParams),
    queryFn: () => getImagingRequests(listParams),
    // Typing keeps the current rows until the new result arrives; a new filter shows the loading rows.
    placeholderData: (previous, previousQuery) =>
      (previousQuery?.queryKey[3] as typeof listParams | undefined)?.filter === filter
        ? keepPreviousData(previous)
        : undefined,
  })

  const update = (next: { q?: string; filter?: ImagingFilter }) =>
    setParams(
      (current) => {
        const p = new URLSearchParams(current)
        if (next.q !== undefined) p.set('q', next.q)
        if (next.filter !== undefined) p.set('filter', next.filter)
        for (const [key, value] of [...p]) if (!value || value === 'all') p.delete(key)
        return p
      },
      { replace: true },
    )

  let view: RequestsView
  if (forced === 'loading') view = { kind: 'loading', counts: query.data?.counts }
  else if (forced === 'error') view = { kind: 'error' }
  else if (forced === 'empty') view = { kind: 'ready', data: EMPTY }
  else if (query.data) view = { kind: 'ready', data: query.data }
  else if (query.isError) view = { kind: 'error' }
  else view = { kind: 'loading' }

  return {
    search,
    /** The search the shown rows were filtered with (debounced). */
    appliedSearch: debouncedSearch,
    filter,
    setSearch: (q: string) => update({ q }),
    setFilter: (f: ImagingFilter) => update({ filter: f }),
    view,
    /** Fetch time of the rows on screen, for "Last updated 10:42". */
    updatedAt: query.dataUpdatedAt,
    refreshing: query.isFetching,
    refetch: () => void query.refetch(),
  }
}
