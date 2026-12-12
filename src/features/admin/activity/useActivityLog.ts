import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getAllActivity, queryKeys } from '@/api'
import type { ForcedView } from '@/features/shared/dashboard/cardView'
import { isoDay } from '@/lib/dates'
import type { ActivityLog } from '@/types/models'

export const PAGE_SIZE = 8

export type ResultFilter = '' | 'success' | 'failed'

export type ActivityView =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; rows: ActivityLog[]; all: ActivityLog[] }

/**
 * System Activity state. The contract filters by date, module and result but has no text search,
 * so one day's lines are loaded and the search and paging happen here.
 */
export function useActivityLog(forced: ForcedView) {
  const [day, setDayValue] = useState(() => isoDay())
  const [module, setModuleValue] = useState('')
  const [result, setResultValue] = useState<ResultFilter>('')
  const [search, setSearchValue] = useState('')
  const [page, setPage] = useState(1)

  const filters = {
    from: new Date(`${day}T00:00:00`).toISOString(),
    to: new Date(`${day}T23:59:59.999`).toISOString(),
    module: module || undefined,
    result: result || undefined,
  }
  const query = useQuery({
    queryKey: queryKeys.admin.activity(filters),
    queryFn: () => getAllActivity(filters),
  })

  const text = search.trim().toLowerCase()
  const match = (l: ActivityLog) =>
    !text || `${l.user?.name ?? 'System'} ${l.action}`.toLowerCase().includes(text)

  let view: ActivityView
  if (forced === 'loading') view = { kind: 'loading' }
  else if (forced === 'error') view = { kind: 'error' }
  else if (forced === 'empty') view = { kind: 'ready', rows: [], all: [] }
  else if (query.data) {
    const all = query.data.filter(match)
    view = { kind: 'ready', all, rows: all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) }
  } else view = query.isError ? { kind: 'error' } : { kind: 'loading' }

  /** Any filter change goes back to page 1. */
  const reset =
    <T>(set: (value: T) => void) =>
    (value: T) => {
      set(value)
      setPage(1)
    }

  return {
    day,
    module,
    result,
    search,
    searchedFor: search.trim(),
    page,
    setPage,
    setDay: reset((value: string) => setDayValue(value || isoDay())),
    setModule: reset(setModuleValue),
    setResult: reset(setResultValue),
    setSearch: reset(setSearchValue),
    filters,
    view,
    failed: forced === 'error' || (query.isError && !query.data),
    lastUpdatedAt: query.dataUpdatedAt,
    refetch: () => void query.refetch(),
  }
}
