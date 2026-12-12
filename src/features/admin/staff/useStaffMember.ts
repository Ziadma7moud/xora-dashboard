import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { getStaffMember, queryKeys, setStaffStatus, unlockStaffMember } from '@/api'
import { useCrumbStore } from '@/store/crumbStore'
import type { User } from '@/types/models'

/** The breadcrumb reads "User Management / Dr. Karim Adel" (Figma 4268:43316). */
export const crumbKey = (id: string) => `staff:${id}`

export function useStaffMember(id: string) {
  const setLabel = useCrumbStore((s) => s.setLabel)
  const query = useQuery({
    queryKey: queryKeys.admin.staffMember(id),
    queryFn: () => getStaffMember(id),
  })
  const name = query.data?.name
  useEffect(() => {
    if (name) setLabel(crumbKey(id), name)
  }, [id, name, setLabel])
  return query
}

/** Puts a changed account into every cached view and refreshes the lists and the dashboard. */
export function useRefreshStaff() {
  const queryClient = useQueryClient()
  return (user: User) => {
    queryClient.setQueryData(queryKeys.admin.staffMember(user.id), user)
    void queryClient.invalidateQueries({ queryKey: ['admin'] })
  }
}

/** POST /users/{id}/unlock */
export function useUnlock(id: string) {
  const refresh = useRefreshStaff()
  return useMutation({ mutationFn: () => unlockStaffMember(id), onSuccess: refresh })
}

/** PATCH /users/{id}/status */
export function useSetStatus(id: string) {
  const refresh = useRefreshStaff()
  return useMutation({
    mutationFn: (status: 'active' | 'inactive') => setStaffStatus(id, status),
    onSuccess: refresh,
  })
}
