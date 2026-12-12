import { useQuery } from '@tanstack/react-query'
import { getAllStaff, queryKeys } from '@/api'
import type { Role } from '@/types/domain'

/**
 * Role of each staff member by id. The activity log names a person but not their role, so the
 * role under the name comes from the staff list (a gap in the contract, see docs/figma-issues.md).
 */
export function useStaffRoles() {
  const { data } = useQuery({ queryKey: queryKeys.admin.staffAll(), queryFn: getAllStaff })
  return (id: string | undefined): Role | undefined => data?.find((u) => u.id === id)?.role
}
