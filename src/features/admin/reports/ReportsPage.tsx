import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getStats, queryKeys } from '@/api'
import { Alert, Button, EmptyState, Modal, PageTitle, Select } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { downloadText, toCsv } from '@/lib/csv'
import { toast } from '@/store/toastStore'
import { PageBanners } from '../shared/PageBanners'
import { ReportCards, ReportSkeleton, WaitCard } from './ReportFigures'
import { fileStamp, RANGES, rangeText, reportRows, summary } from './reportText'
import { VisitsChart } from './VisitsChart'

type Forced = 'loading' | 'error' | 'empty' | null

/**
 * Admin › Reports & Statistics (`/admin/reports`). Figma: Default 4052:28776, export states
 * 4052:29056/29308/29548, Loading 4238:41649, Empty 4238:41932, Could not load 4238:42208.
 * Demo keys: L · E · 0 · O offline · F next request (export) fails.
 */
export function ReportsPage() {
  const [weeks, setWeeks] = useState(4)
  const [forced, setForced] = useState<Forced>(null)
  const [exporting, setExporting] = useState(false)
  const [exportFailed, setExportFailed] = useState(false)
  const query = useQuery({ queryKey: queryKeys.admin.stats(weeks), queryFn: () => getStats(weeks) })

  const toggle = (view: Exclude<Forced, null>) => setForced((v) => (v === view ? null : view))
  useDemoKeys({
    L: () => toggle('loading'),
    E: () => toggle('error'),
    '0': () => toggle('empty'),
    O: () => useDemoStore.getState().toggleOffline(),
    F: () => useDemoStore.getState().armFailure(),
  })

  const stats = forced === 'loading' || forced === 'error' ? undefined : query.data
  const empty = forced === 'empty' || (!!stats && summary(stats).total === 0)
  const failed = forced === 'error' || (query.isError && !query.data)
  const retry = () => {
    setForced(null)
    void query.refetch()
  }
  const range = rangeText(weeks)

  const exportReport = async () => {
    setExportFailed(false)
    setExporting(true)
    try {
      const data = await getStats(weeks)
      downloadText(
        `xora-report-${fileStamp()}.csv`,
        toCsv(['Week starting', 'Critical', 'Urgent', 'Normal'], reportRows(data)),
      )
      toast({ type: 'success', title: 'Report exported', message: 'The report was downloaded.' })
    } catch {
      setExportFailed(true)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        title="Reports & Statistics"
        subtitle="Operational statistics for the emergency department."
        actions={
          <Button
            loading={exporting}
            disabled={!stats || empty}
            onClick={() => void exportReport()}
          >
            {exporting ? 'Exporting...' : 'Export report'}
          </Button>
        }
      />
      <PageBanners
        failed={failed}
        lastUpdatedAt={query.dataUpdatedAt}
        errorTitle="Could not load reports"
        onRetry={retry}
      />
      {exportFailed && (
        <Alert
          type="error"
          prominent
          title="Export failed"
          actionLabel="Retry export"
          onAction={() => void exportReport()}
          onDismiss={() => setExportFailed(false)}
        >
          The report could not be exported. Nothing was downloaded.
        </Alert>
      )}

      <div className="flex items-center gap-3 pb-9">
        <Select
          aria-label="Date range"
          className="w-[240px] shrink-0"
          value={String(weeks)}
          onChange={(v) => setWeeks(Number(v))}
          options={RANGES.map((n) => ({ value: String(n), label: rangeText(n) }))}
        />
        {/* `/stats` has no department filter and there is no PDF endpoint. */}
        <Select
          aria-label="Department"
          className="w-[200px] shrink-0"
          disabled
          value="all"
          onChange={() => {}}
          options={[{ value: 'all', label: 'All departments' }]}
        />
        <Select
          aria-label="Format"
          className="w-[120px] shrink-0"
          value="csv"
          onChange={() => {}}
          options={[{ value: 'csv', label: 'CSV' }]}
        />
      </div>

      {empty ? (
        <EmptyState
          className="mx-auto w-full rounded-xl border border-gray-100 py-10"
          title="No data for this period"
          description="Try another date range or department."
        />
      ) : stats ? (
        <>
          <ReportCards stats={stats} weeks={weeks} />
          <div className="grid grid-cols-[minmax(0,660fr)_minmax(0,408fr)] items-start gap-4">
            <VisitsChart stats={stats} />
            <WaitCard stats={stats} />
          </div>
        </>
      ) : failed ? (
        <EmptyState
          type="error"
          className="mx-auto w-full rounded-xl border border-gray-100 py-12"
          title="Could not load reports"
          description="We could not reach the server. Try again in a moment."
          action={<Button onClick={retry}>Retry</Button>}
        />
      ) : (
        <ReportSkeleton />
      )}

      <Modal
        open={exporting}
        tone="loading"
        title="Preparing your report..."
        description={`Generating the CSV for ${range}. This can take up to a minute.`}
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
