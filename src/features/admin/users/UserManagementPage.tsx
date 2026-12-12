import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, PageTitle, Select, TextInput } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import type { ForcedView } from '@/features/shared/dashboard/cardView'
import { toast } from '@/store/toastStore'
import { adminPaths, ROLE_ORDER, roleLabel, userPath } from '../shared/adminText'
import { PageBanners } from '../shared/PageBanners'
import { exportStaffCsv } from './exportStaffCsv'
import { StaffTableCard } from './StaffTableCard'
import { useStaffList } from './useStaffList'

const ALL = ''
const STATUS_OPTIONS = [
  { value: ALL, label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'invited', label: 'Pending invite' },
]

/**
 * Admin › User Management (`/admin/users`). Figma: Default 4046:23879, Search results 4046:24248,
 * Filtered 4046:24428 (and 4419:53090 …), No results 4046:24664, Loading 4046:24836,
 * Could not load 4046:25047, Offline 4237:39524.
 * Demo keys: L loading · E load error · 0 no results · O offline · F next request fails.
 */
export function UserManagementPage() {
  const navigate = useNavigate()
  const [forced, setForced] = useState<ForcedView>(null)
  const [exporting, setExporting] = useState(false)
  const list = useStaffList(forced)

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
    list.refetch()
  }

  const filters = [
    list.role && roleLabel(list.role),
    list.departmentName,
    list.status && STATUS_OPTIONS.find((o) => o.value === list.status)?.label,
  ].filter(Boolean)
  const total = list.view.kind === 'ready' ? list.view.total : 0
  const caption = list.searchedFor
    ? total === 0
      ? '0 results'
      : `${total} result${total === 1 ? '' : 's'} for “${list.searchedFor}”`
    : filters.length
      ? `Filters: ${filters.join(' · ')}`
      : `Sorted by name (${list.sort === 'name' ? 'A–Z' : 'Z–A'})`

  const hasQuery = !!list.searchedFor || list.filtered
  const emptyTitle = list.searchedFor
    ? `No staff match “${list.searchedFor}”`
    : list.filtered
      ? 'No staff match these filters'
      : null

  const exportCsv = async () => {
    setExporting(true)
    try {
      const count = await exportStaffCsv(list.params)
      toast({
        type: 'success',
        title: 'Staff list exported',
        message: `${count} staff in the CSV file.`,
      })
    } catch {
      toast({
        type: 'error',
        title: 'Could not export',
        message: 'Check your connection and try again.',
      })
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        title="User Management"
        subtitle="Create, edit and deactivate staff accounts."
        actions={
          <>
            <Button variant="neutral" loading={exporting} onClick={() => void exportCsv()}>
              Export CSV
            </Button>
            <Button
              size="action"
              iconEnd={<Plus className="size-5" aria-hidden />}
              onClick={() => navigate(adminPaths.newUser)}
            >
              Add staff member
            </Button>
          </>
        }
      />

      <PageBanners
        failed={list.failed}
        lastUpdatedAt={list.lastUpdatedAt}
        errorTitle="Could not load staff accounts"
        onRetry={retry}
      />

      <div role="search" className="flex items-center gap-3">
        <TextInput
          compact
          type="search"
          aria-label="Search staff"
          placeholder="Search user or action"
          value={list.search}
          onChange={(e) => list.setSearch(e.target.value)}
          className="w-[300px] shrink-0"
        />
        <Select
          aria-label="Role"
          className="w-[180px] shrink-0"
          value={list.role ?? ALL}
          onChange={list.setRole}
          options={[
            { value: ALL, label: 'All roles' },
            ...ROLE_ORDER.map((role) => ({ value: role, label: roleLabel(role) })),
          ]}
        />
        <Select
          aria-label="Department"
          className="w-[190px] shrink-0"
          value={list.departmentId ?? ALL}
          onChange={list.setDepartment}
          options={[
            { value: ALL, label: 'All departments' },
            ...list.departments.map((d) => ({ value: d.id, label: d.name })),
          ]}
        />
        <Select
          aria-label="Status"
          className="w-[170px] shrink-0"
          value={list.status ?? ALL}
          onChange={list.setStatus}
          options={STATUS_OPTIONS}
        />
      </div>

      <StaffTableCard
        view={list.view}
        caption={caption}
        sort={list.sort}
        onToggleSort={list.toggleSort}
        page={list.page}
        onPageChange={list.setPage}
        emptyTitle={forced === 'empty' && !hasQuery ? 'No staff match these filters' : emptyTitle}
        onClear={list.clearFilters}
        onRetry={retry}
        onView={(id) => navigate(userPath(id))}
      />
    </div>
  )
}
