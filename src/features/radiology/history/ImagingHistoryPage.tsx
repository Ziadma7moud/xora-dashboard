import { useState } from 'react'
import { Alert, DateInput, FilterChip, PageTitle, TextInput } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { formatTime, isoDay } from '@/lib/dates'
import { HistoryTable } from './HistoryTable'
import { FILTER_LABEL, HISTORY_FILTERS } from './historyText'
import { useImagingHistory, type ForcedView } from './useImagingHistory'

/**
 * Radiology Technician › Imaging History (`/radiology/history`).
 * Figma: Default 4035:13494, Filtered 4035:13770 / 4197:35103 / 4428:57442 / 4428:57576,
 * Reanalysis required 4268:44120, Empty 4035:13904, Loading 4230:37758, Could not load
 * 4230:38051, Offline 4230:38178. Demo keys: L loading · E error · 0 empty · O offline.
 */
export function ImagingHistoryPage() {
  const online = useOnlineStatus()
  const [forced, setForced] = useState<ForcedView>(null)
  const [offlineDismissed, setOfflineDismissed] = useState(false)
  const [lastOnline, setLastOnline] = useState(online)
  const history = useImagingHistory(forced, online)
  const { view } = history

  if (online !== lastOnline) {
    setLastOnline(online)
    setOfflineDismissed(false)
  }

  const toggle = (v: Exclude<ForcedView, null>) => setForced((f) => (f === v ? null : v))
  useDemoKeys({
    L: () => toggle('loading'),
    E: () => toggle('error'),
    '0': () => toggle('empty'),
    O: () => useDemoStore.getState().toggleOffline(),
  })

  const retry = () => {
    setForced(null)
    history.refetch()
  }

  const updated = history.updatedAt ? formatTime(new Date(history.updatedAt).toISOString()) : null
  const counts = view.kind === 'ready' ? view.data.counts : null

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        title="Imaging History"
        subtitle="X-rays you uploaded and the status of their AI analysis."
      />

      {!online && !offlineDismissed && (
        <Alert type="warning" title="You are offline" onDismiss={() => setOfflineDismissed(true)}>
          Showing history{updated ? ` from ${updated}` : ''}. You can review records, but changes
          are paused until you reconnect.
        </Alert>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <TextInput
          type="search"
          compact
          aria-label="Search patients"
          placeholder="Search patients"
          value={history.search}
          onChange={(e) => history.setSearch(e.target.value)}
          className="w-[320px]"
        />
        <DateInput
          display="day"
          aria-label="Upload date"
          value={history.date}
          max={isoDay()}
          onChange={history.setDate}
          className="w-[220px]"
        />
        {counts && online && (
          <div role="group" aria-label="Filter history" className="flex flex-wrap gap-2">
            {HISTORY_FILTERS.filter(
              (f) => f !== 'reanalysis' || counts[f] > 0 || history.filter === f,
            ).map((f) => (
              <FilterChip
                key={f}
                selected={history.filter === f}
                onClick={() => history.setFilter(f)}
              >
                {FILTER_LABEL[f]} ({counts[f]})
              </FilterChip>
            ))}
          </div>
        )}
      </div>

      <section className="rounded-xl border border-gray-100 bg-gray-25 p-6">
        <HistoryTable
          view={view}
          search={history.search}
          onRetry={retry}
          onClearSearch={() => history.setSearch('')}
          onShowAll={() => history.setFilter('all')}
        />
      </section>
    </div>
  )
}
