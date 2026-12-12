import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { getDepartments, getStaffPage, queryKeys, type StaffListParams } from '@/api'
import type { ForcedView } from '@/features/shared/dashboard/cardView'
import type { Role, UserStatus } from '@/types/domain'
import type { Department, User } from '@/types/models'
import { ROLE_ORDER } from '../shared/adminText'
import { useDebounced } from '../shared/useDebounced'

/** Rows per page — the Figma table shows eight (4046:23879). */
export const PAGE_SIZE = 8

const STATUSES: UserStatus[] = ['active', 'inactive', 'invited']

export type StaffView =
  { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; rows: User[]; total: number }

/**
 * User Management state. Search, filters, sort and page live in the URL
 * (`?q=&role=&department=&status=&sort=&page=`) so the back button and shared links keep them.
 */
export function useStaffList(forced: ForcedView) {
  const [params, setParams] = useSearchParams()
  const search = params.get('q') ?? ''
  const rawRole = params.get('role') as Role | null
  const role = rawRole && ROLE_ORDER.includes(rawRole) ? rawRole : undefined
  const rawStatus = params.get('status') as UserStatus | null
  const status = rawStatus && STATUSES.includes(rawStatus) ? rawStatus : undefined
  const departmentId = params.get('department') ?? undefined
  const sort = params.get('sort') === '-name' ? '-name' : 'name'
  const page = Math.max(1, Number(params.get('page')) || 1)
  const searchedFor = useDebounced(search.trim())

  const listParams: StaffListParams = {
    search: searchedFor || undefined,
    role,
    departmentId,
    status,
    sort,
    page,
    limit: PAGE_SIZE,
  }
  const list = useQuery({
    queryKey: queryKeys.admin.staffList(listParams),
    queryFn: () => getStaffPage(listParams),
    // Paging or sorting keeps the rows on screen; a new search or filter shows the loading rows.
    placeholderData: (previous, previousQuery) => {
      const prev = previousQuery?.queryKey[3] as StaffListParams | undefined
      return prev &&
        prev.search === listParams.search &&
        prev.role === role &&
        prev.status === status &&
        prev.departmentId === departmentId
        ? keepPreviousData(previous)
        : undefined
    },
  })
  const departments = useQuery({
    queryKey: queryKeys.admin.departments(),
    queryFn: getDepartments,
  })

  /** Updates URL params; any change other than the page goes back to page 1. */
  const update = (
    next: Partial<Record<'q' | 'role' | 'department' | 'status' | 'sort' | 'page', string>>,
  ) =>
    setParams(
      (current) => {
        const p = new URLSearchParams(current)
        for (const [key, value] of Object.entries(next)) p.set(key, value)
        if (next.page === undefined) p.delete('page')
        for (const [key, value] of [...p])
          if (!value || (key === 'sort' && value === 'name')) p.delete(key)
        return p
      },
      { replace: true },
    )

  let view: StaffView
  if (forced === 'loading') view = { kind: 'loading' }
  else if (forced === 'error') view = { kind: 'error' }
  else if (forced === 'empty') view = { kind: 'ready', rows: [], total: 0 }
  else if (list.data) view = { kind: 'ready', rows: list.data.items, total: list.data.meta.total }
  else if (list.isError) view = { kind: 'error' }
  else view = { kind: 'loading' }

  const departmentList: Department[] = departments.data ?? []
  return {
    search,
    searchedFor,
    role,
    status,
    departmentId,
    departmentName: departmentList.find((d) => d.id === departmentId)?.name,
    departments: departmentList,
    sort: sort as 'name' | '-name',
    page,
    params: listParams,
    view,
    filtered: !!(role || status || departmentId),
    setSearch: (q: string) => update({ q }),
    setRole: (value: string) => update({ role: value }),
    setDepartment: (value: string) => update({ department: value }),
    setStatus: (value: string) => update({ status: value }),
    toggleSort: () => update({ sort: sort === 'name' ? '-name' : 'name' }),
    setPage: (value: number) => update({ page: String(value) }),
    clearFilters: () => setParams({}, { replace: true }),
    failed: forced === 'error' || (list.isError && !list.data),
    lastTotal: list.data?.meta.total,
    lastUpdatedAt: list.dataUpdatedAt,
    refetch: () => void list.refetch(),
  }
}
