import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getRoles, queryKeys, updateRolePermissions } from '@/api'
import type { Role } from '@/types/domain'
import type { Permission, RoleInfo } from '@/types/models'

/** Pending edits: role → the permissions it should end up with. */
export type Draft = Partial<Record<Role, Permission[]>>

export function useRoles() {
  return useQuery({ queryKey: queryKeys.admin.roles(), queryFn: getRoles })
}

/** Saves every changed role (one PATCH /roles/{key} each), then refreshes roles and staff. */
export function useSaveRoles() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (draft: Draft) => {
      const saved: RoleInfo[] = []
      for (const [key, permissions] of Object.entries(draft) as [Role, Permission[]][]) {
        saved.push(await updateRolePermissions(key, permissions))
      }
      return saved
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: ['admin'] }),
  })
}
