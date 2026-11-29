import { useState } from 'react'
import { Alert, Button, FilterChip, PageTitle, TextInput } from '@/components/ui'
import type { ImagingFilter } from '@/api'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { formatTime } from '@/lib/dates'
import { RequestsTable } from './RequestsTable'
import { FILTERS, useImagingRequests, type ForcedView } from './useImagingRequests'

const CHIP_LABEL: Record<ImagingFilter, string> = {
  all: 'All',
  critical: 'Critical',
  urgent: 'Urgent',
  normal: 'Normal',
  'ai-failed': 'AI failed',
}

/** Card header text for a chip other than All ("Filter: Critical priority"). */
const FILTER_LABEL: Record<Exclude<ImagingFilter, 'all'>, string> = {
  critical: 'Critical priority',
  urgent: 'Urgent priority',
  normal: 'Normal priority',
  'ai-failed': 'AI failed',
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/**
 * Radiology Technician › Imaging Requests (`/radiology/requests`).
 * Figma: Default 4032:10040, Search results 4032:10401, Filtered: Critical 4032:10538,
 * No results 4032:10700, Empty 4032:10821, Loading 4032:10940, Could not load 4032:11094,
 * Offline 4032:11215. Demo keys: L loading · E error · 0 empty · O offline · F next request fails.
 */
export function ImagingRequestsPage() {
  const online = useOnlineStatus()
  const [forced, setForced] = useState<ForcedView>(null)
  const [offlineDismissed, setOfflineDismissed] = useState(false)
  const [lastOnline, setLastOnline] = useState(online)
  const list = useImagingRequests(forced)
  const { view } = list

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
    F: () => useDemoStore.getState().armFailure(),
  })

  const retry = () => {
    setForced(null)
    list.refetch()
  }

  const counts =
    view.kind === 'ready' ? view.data.counts : view.kind === 'loading' ? view.counts : undefined
  const updated = list.updatedAt ? formatTime(new Date(list.updatedAt).toISOString()) : null

  let caption = 'Sorted by priority, then waiting time'
  let total: string | null = null
  if (view.kind === 'loading') {
    caption = 'Loading requests...'
    if (counts) total = plural(counts[list.filter], 'request')
  } else if (view.kind === 'ready') {
    const n = view.data.rows.length
    total = plural(n, 'request')
    if (!online && updated) caption = `Last updated ${updated}`
    else if (list.appliedSearch)
      caption = n > 0 ? `${plural(n, 'result')} for “${list.appliedSearch}”` : '0 results'
    else if (list.filter !== 'all') caption = `Filter: ${FILTER_LABEL[list.filter]}`
  }

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        title="Imaging Requests"
        subtitle="X-ray requests from doctors. Verify the patient before every upload."
        actions={
          <Button variant="neutral" onClick={retry}>
            Refresh
          </Button>
        }
      />

      {!online && !offlineDismissed && (
        <Alert type="warning" title="You are offline" onDismiss={() => setOfflineDismissed(true)}>
          Showing requests{updated ? ` from ${updated}` : ''}. You can review details, but uploads
          are paused until you reconnect.
        </Alert>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TextInput
          type="search"
          aria-label="Search by patient name or visit ID"
          placeholder="Search by patient name or visit ID"
          value={list.search}
          onChange={(e) => list.setSearch(e.target.value)}
          className="w-[340px]"
        />
        {view.kind !== 'error' && (
          <div role="group" aria-label="Filter requests" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <FilterChip key={f} selected={list.filter === f} onClick={() => list.setFilter(f)}>
                {CHIP_LABEL[f]}
                {counts && ` (${counts[f]})`}
              </FilterChip>
            ))}
          </div>
        )}
      </div>

      <section className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-gray-25 p-6">
        <div className="flex items-center justify-between gap-3 text-14-regular whitespace-nowrap">
          <p className="truncate text-gray-500">{caption}</p>
          {total && <p className="text-14-medium text-gray-600">{total}</p>}
        </div>
        <RequestsTable
          view={view}
          search={list.appliedSearch}
          filter={list.filter}
          onRetry={retry}
          onClearSearch={() => list.setSearch('')}
          onShowAll={() => list.setFilter('all')}
        />
      </section>
    </div>
  )
}
