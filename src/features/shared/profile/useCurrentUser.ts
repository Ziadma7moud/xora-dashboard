import { useQuery } from '@tanstack/react-query'
import { getCurrentUser, queryKeys } from '@/api'
import { useAuthStore } from '@/store/authStore'

/** Signed-in staff member (same query the App Header uses, so it is usually already cached). */
export function useCurrentUser() {
  const userId = useAuthStore((s) => s.session?.userId) ?? ''
  const query = useQuery({
    queryKey: queryKeys.me(userId),
    queryFn: () => getCurrentUser(userId),
    enabled: !!userId,
  })
  return { userId, ...query }
}
