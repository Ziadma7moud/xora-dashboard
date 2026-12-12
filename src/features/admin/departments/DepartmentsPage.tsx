import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getDepartmentOverview, queryKeys } from '@/api'
import { Button, EmptyState, PageTitle } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { downloadText, toCsv } from '@/lib/csv'
import { formatTime, isoDay } from '@/lib/dates'
import { toast } from '@/store/toastStore'
import type { DepartmentOverview } from '@/types/models'
import { PageBanners } from '../shared/PageBanners'
import { DepartmentCard, DepartmentSkeleton } from './DepartmentCard'

type Forced = 'loading' | 'error' | 'empty' | null

/** "Export": one row per department with its figures (no Figma frame for the file itself). */
function exportCsv(departments: DepartmentOverview[]) {
  const csv = toCsv(
    ['Department', 'Load', 'Staff on shift', 'Staff total', 'Figures', 'Note'],
    departments.map((d) => [
      d.name,
      d.load === 'high' ? 'High load' : 'Normal',
      String(d.staffOnShift),
      String(d.staffTotal),
      d.metrics.map((m) => `${m.label}: ${m.value}`).join('; '),
      d.note ?? '',
    ]),
  )
  downloadText(`xora-departments-${isoDay()}.csv`, csv)
  toast({
    type: 'success',
    title: 'Departments exported',
    message: `${departments.length} departments in the CSV file.`,
  })
}

/** Figma's card order; a department it does not draw goes last, in the back-end's order. */
const ORDER = ['Emergency', 'Reception', 'Radiology']
const rank = (d: DepartmentOverview) => {
  const i = ORDER.indexOf(d.name)
  return i === -1 ? ORDER.length : i
}
const inFigmaOrder = (list: DepartmentOverview[]) => [...list].sort((a, b) => rank(a) - rank(b))

/**
 * Admin › Departments (`/admin/departments`). Figma: Overview 4050:28292, Loading 4238:40954,
 * Empty 4238:41225, Could not load 4238:41431. Demo keys: L · E · 0 · O offline · F failure.
 */
export function DepartmentsPage() {
  const [forced, setForced] = useState<Forced>(null)
  const query = useQuery({
    queryKey: queryKeys.admin.departmentOverview(),
    queryFn: getDepartmentOverview,
  })
  const toggle = (view: Exclude<Forced, null>) => setForced((v) => (v === view ? null : view))
  useDemoKeys({
    L: () => toggle('loading'),
    E: () => toggle('error'),
    '0': () => toggle('empty'),
    O: () => useDemoStore.getState().toggleOffline(),
    F: () => useDemoStore.getState().armFailure(),
  })

  const data = forced === 'loading' || forced === 'error' ? undefined : query.data
  const departments = forced === 'empty' ? [] : data && inFigmaOrder(data.departments)
  const failed = forced === 'error' || (query.isError && !query.data)
  const retry = () => {
    setForced(null)
    void query.refetch()
  }
  const updated =
    query.data?.updatedAt ??
    (query.dataUpdatedAt ? new Date(query.dataUpdatedAt).toISOString() : null)

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        title="Departments"
        subtitle={`Staffing and activity across departments today.${updated ? ` Updated ${formatTime(updated)}.` : ''}`}
        actions={
          <Button
            variant="neutral"
            disabled={!departments?.length}
            onClick={() => departments && exportCsv(departments)}
          >
            Export
          </Button>
        }
      />
      <PageBanners
        failed={failed}
        lastUpdatedAt={query.dataUpdatedAt}
        errorTitle="Could not load departments"
        onRetry={retry}
      />
      {departments?.length ? (
        <div className="grid grid-cols-2 items-start gap-4">
          {departments.map((d) => (
            <DepartmentCard key={d.id} department={d} />
          ))}
        </div>
      ) : departments ? (
        <EmptyState
          className="mx-auto w-full rounded-xl border border-gray-100 py-10"
          title="No departments to show"
          description="Departments will appear here once they are set up."
        />
      ) : failed ? (
        <EmptyState
          type="error"
          className="mx-auto w-full rounded-xl border border-gray-100 py-12"
          title="Could not load departments"
          description="We could not reach the server. Try again in a moment."
          action={<Button onClick={retry}>Retry</Button>}
        />
      ) : (
        <DepartmentSkeleton />
      )}
    </div>
  )
}
