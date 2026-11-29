import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import {
  getVisitList,
  getVisitStats,
  queryKeys,
  type VisitFilter,
  type VisitListPage,
  type VisitStats,
} from '@/api'

/** Rows per page — Figma shows six ("Showing 1–6 of 24 visits"). */
export const PAGE_SIZE = 6

const FILTERS: VisitFilter[] = ['all', 'awaiting', 'ready', 'completed-today']

export type VisitListView =
  { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; data: VisitListPage }

export type VisitStatsView = { kind: 'loading' } | { kind: 'ready'; data: VisitStats }

/** Emergency Visits data. Filter and page live in the URL (`?filter=&page=`). */
export function useVisitList(forcedLoading: boolean) {
  const [params, setParams] = useSearchParams()
  const rawFilter = params.get('filter') as VisitFilter | null
  const filter = rawFilter && FILTERS.includes(rawFilter) ? rawFilter : 'all'
  const page = Math.max(1, Number(params.get('page')) || 1)

  const listParams = { filter, page, pageSize: PAGE_SIZE }
  const list = useQuery({
    queryKey: queryKeys.visits.list(listParams),
    queryFn: () => getVisitList(listParams),
    // Paging keeps the rows on screen; a new filter shows the loading rows.
    placeholderData: (previous, previousQuery) =>
      (previousQuery?.queryKey[2] as typeof listParams | undefined)?.filter === filter
        ? keepPreviousData(previous)
        : undefined,
  })
  const stats = useQuery({ queryKey: queryKeys.visits.stats(), queryFn: getVisitStats })

  const update = (next: { filter?: VisitFilter; page?: number }) =>
    setParams(
      (current) => {
        const p = new URLSearchParams(current)
        if (next.filter) p.set('filter', next.filter)
        if (next.page && next.page > 1) p.set('page', String(next.page))
        else p.delete('page')
        if (p.get('filter') === 'all') p.delete('filter')
        return p
      },
      { replace: true },
    )

  let view: VisitListView
  if (forcedLoading) view = { kind: 'loading' }
  else if (list.data) view = { kind: 'ready', data: list.data }
  else if (list.isError) view = { kind: 'error' }
  else view = { kind: 'loading' }

  const statsView: VisitStatsView =
    forcedLoading || !stats.data ? { kind: 'loading' } : { kind: 'ready', data: stats.data }

  return {
    filter,
    page,
    setFilter: (f: VisitFilter) => update({ filter: f }),
    setPage: (p: number) => update({ page: p }),
    view,
    stats: stats.isError && !stats.data && !forcedLoading ? null : statsView,
    refetch: () => {
      void list.refetch()
      void stats.refetch()
    },
  }
}
