import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ApiError, queryKeys, takeCase } from '@/api'
import { toast } from '@/store/toastStore'
import type { Visit } from '@/types/models'

/** Refreshes everything a change to a case can touch. */
export function useRefreshCases() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.visits.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.queue() }),
    ])
}

/** The message for a refused or failed action (409 = another doctor took the case). */
export const failureText = (error: unknown) =>
  error instanceof ApiError && error.status >= 400 && error.status < 500
    ? error.message
    : 'Check your connection and try again.'

/** The footer line after a failed save; a refusal (409) says why. */
export const saveFailure = (error: unknown, text: string) =>
  error instanceof ApiError && error.status === 409 ? `Could not save. ${error.message}.` : text

/** "Start review": takes the case for this doctor and opens the review. */
export function useTakeCase(onTaken?: () => void) {
  const refresh = useRefreshCases()
  return useMutation({
    mutationFn: (visit: Pick<Visit, 'id' | 'status'>) => takeCase(visit),
    onSuccess: () => {
      void refresh()
      onTaken?.()
    },
    onError: (error) => {
      void refresh()
      toast({
        type: 'error',
        title: 'Could not start the review',
        message: failureText(error),
      })
    },
  })
}
