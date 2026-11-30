import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { getImagingHistory, HISTORY_STATUS, queryKeys, type HistoryEntry } from '@/api'
import { isoDay } from '@/lib/dates'
import { countByFilter, HISTORY_FILTERS, matchesSearch, type HistoryFilter } from './historyText'

/** Demo override (keys L / E / 0). */
export type ForcedView = 'loading' | 'error' | 'empty' | null

export type HistoryData = {
  /** Uploads of the chosen date that match the chip and the search. */
  rows: HistoryEntry[]
  /** Chip counts for the chosen date (search does not change them). */
  counts: Record<HistoryFilter, number>
}

export type HistoryView =
  { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; data: HistoryData }

/**
 * Imaging History state; search, chip and date live in the URL (`?q=&filter=&date=`). Offline
 * the chips are hidden (Figma 4230:38178), so every saved upload of the date is listed.
 */
export function useImagingHistory(forced: ForcedView, online: boolean) {
  const [params, setParams] = useSearchParams()
  const search = params.get('q') ?? ''
  const date = params.get('date') || isoDay()
  const rawFilter = params.get('filter') as HistoryFilter | null
  const chosen = rawFilter && HISTORY_FILTERS.includes(rawFilter) ? rawFilter : 'all'
  const filter = online ? chosen : 'all'
  const status = filter === 'all' ? undefined : HISTORY_STATUS[filter]

  // Every upload, for the counts; a chip also asks the API for its `status`.
  const all = useQuery({
    queryKey: queryKeys.imaging.history(),
    queryFn: () => getImagingHistory(),
  })
  const filtered = useQuery({
    queryKey: queryKeys.imaging.history(status),
    queryFn: () => getImagingHistory(status),
    enabled: !!status,
  })

  const update = (key: 'q' | 'filter' | 'date', value: string) =>
    setParams(
      (current) => {
        const p = new URLSearchParams(current)
        const isDefault = !value || value === 'all' || (key === 'date' && value === isoDay())
        if (isDefault) p.delete(key)
        else p.set(key, value)
        return p
      },
      { replace: true },
    )

  const onDate = (entries: HistoryEntry[]) => entries.filter((e) => isoDay(e.uploadedAt) === date)

  let view: HistoryView
  if (forced === 'loading') view = { kind: 'loading' }
  else if (forced === 'error') view = { kind: 'error' }
  else if (forced === 'empty') {
    view = { kind: 'ready', data: { rows: [], counts: countByFilter([]) } }
  } else if (all.data) {
    // Until the `status` answer arrives, the rows come from the full list.
    const source = onDate((status && filtered.data) || all.data)
    view = {
      kind: 'ready',
      data: {
        rows: source
          .filter((e) => filter === 'all' || e.state === filter)
          .filter((e) => matchesSearch(e, search)),
        counts: countByFilter(onDate(all.data)),
      },
    }
  } else if (all.isError) view = { kind: 'error' }
  else view = { kind: 'loading' }

  return {
    search,
    date,
    filter,
    setSearch: (q: string) => update('q', q),
    setFilter: (f: HistoryFilter) => update('filter', f),
    setDate: (d: string) => update('date', d),
    view,
    /** Fetch time of the rows on screen, for "Showing history from 10:42". */
    updatedAt: all.dataUpdatedAt,
    refetch: () => {
      void all.refetch()
      if (status) void filtered.refetch()
    },
  }
}
