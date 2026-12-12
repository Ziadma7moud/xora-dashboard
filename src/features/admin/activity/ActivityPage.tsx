import { useState } from 'react'
import { Alert, Button, DateInput, Modal, PageTitle, Select, TextInput } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import type { ForcedView } from '@/features/shared/dashboard/cardView'
import { daysAgo, formatDate, isoDay } from '@/lib/dates'
import { toast } from '@/store/toastStore'
import { PageBanners } from '../shared/PageBanners'
import { ACTIVITY_MODULES, moduleLabel } from './activityText'
import { ActivityTableCard } from './ActivityTableCard'
import { exportActivity } from './exportActivity'
import { useActivityLog, type ResultFilter } from './useActivityLog'

/** "Today, 12 Nov 2026" — the text of the date filter. */
const dayText = (day: string) => {
  const iso = new Date(`${day}T12:00:00`).toISOString()
  return daysAgo(iso) === 0 ? `Today, ${formatDate(iso)}` : formatDate(iso)
}

/**
 * Admin › System Activity (`/admin/activity`). Figma: Default 4052:27872, Failed filter
 * 4052:28213, Empty 4052:28403, Loading 4052:28570, Offline 4237:39849, Could not load
 * 4237:40217, Exporting 4419:52193, Exported 4419:52239, Export failed 4419:52285.
 * Demo keys: L · E · 0 · O offline · F next request (export) fails.
 */
export function ActivityPage() {
  const [forced, setForced] = useState<ForcedView>(null)
  const [exporting, setExporting] = useState(false)
  const [exportFailed, setExportFailed] = useState(false)
  const log = useActivityLog(forced)

  const toggle = (view: Exclude<ForcedView, null>) => setForced((v) => (v === view ? null : view))
  useDemoKeys({
    L: () => toggle('loading'),
    E: () => toggle('error'),
    '0': () => toggle('empty'),
    O: () => useDemoStore.getState().toggleOffline(),
    F: () => useDemoStore.getState().armFailure(),
  })

  const retry = () => {
    setForced(null)
    log.refetch()
  }

  const exportLog = async () => {
    setExportFailed(false)
    setExporting(true)
    try {
      await exportActivity(log.filters, log.searchedFor, log.day)
      toast({
        type: 'success',
        title: 'Activity log exported',
        message: 'The activity log was downloaded.',
      })
    } catch {
      setExportFailed(true)
    } finally {
      setExporting(false)
    }
  }

  const filters = [
    log.result && `${log.result === 'failed' ? 'Failed' : 'Successful'} results`,
    log.module && moduleLabel(log.module),
  ].filter(Boolean)
  const caption = log.searchedFor
    ? `Results for “${log.searchedFor}”`
    : filters.length
      ? `Filter: ${filters.join(' · ')}`
      : 'Newest first'

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        title="System Activity"
        subtitle="A log of sign-ins, record changes and system events. Read-only."
        actions={
          <Button variant="neutral" loading={exporting} onClick={() => void exportLog()}>
            {exporting ? 'Exporting...' : 'Export log'}
          </Button>
        }
      />
      <PageBanners
        failed={log.failed}
        lastUpdatedAt={log.lastUpdatedAt}
        errorTitle="Could not load system activity"
        onRetry={retry}
      />
      {exportFailed && (
        <Alert
          type="error"
          prominent
          title="Export failed"
          actionLabel="Retry export"
          onAction={() => void exportLog()}
          onDismiss={() => setExportFailed(false)}
        >
          The activity log could not be exported. Nothing was downloaded.
        </Alert>
      )}

      <div role="search" className="flex items-center gap-3">
        <TextInput
          compact
          type="search"
          aria-label="Search user or action"
          placeholder="Search user or action"
          value={log.search}
          onChange={(e) => log.setSearch(e.target.value)}
          className="w-[300px] shrink-0"
        />
        <DateInput
          display="day"
          aria-label="Date"
          max={isoDay()}
          value={log.day}
          onChange={log.setDay}
          className="w-[210px] shrink-0"
        />
        <Select
          aria-label="Module"
          className="w-[170px] shrink-0"
          value={log.module}
          onChange={log.setModule}
          options={[
            { value: '', label: 'All modules' },
            ...ACTIVITY_MODULES.map((m) => ({ value: m, label: moduleLabel(m) })),
          ]}
        />
        <Select
          aria-label="Result"
          className="w-[160px] shrink-0"
          value={log.result}
          onChange={(v) => log.setResult(v as ResultFilter)}
          options={[
            { value: '', label: 'All results' },
            { value: 'success', label: 'Success' },
            { value: 'failed', label: 'Failed' },
          ]}
        />
      </div>

      <ActivityTableCard
        view={log.view}
        caption={caption}
        page={log.page}
        onPageChange={log.setPage}
        onRetry={retry}
      />

      <Modal
        open={exporting}
        tone="loading"
        title="Preparing the activity log..."
        description={`Generating the activity log for ${dayText(log.day)}. This can take up to a minute.`}
        actions={
          <>
            <Button variant="neutral" disabled>
              Cancel
            </Button>
            <Button loading>Exporting</Button>
          </>
        }
      />
    </div>
  )
}
