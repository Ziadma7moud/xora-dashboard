import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { escalateAnalysis, getAnalysisState, queryKeys, retryAnalysis } from '@/api'
import { isRunning } from './analysisState'

/** How often a running analysis is asked for again. */
const POLL_MS = 3000

/**
 * `GET /imaging-requests/{id}/analysis`, polled while it runs, plus the retry and escalation
 * saves. When the status changes, the request and the radiology lists are read again.
 */
export function useAiAnalysis(requestId: string) {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: queryKeys.imaging.analysis(requestId),
    queryFn: () => getAnalysisState(requestId),
    staleTime: 0,
    refetchInterval: (q) => (isRunning(q.state.data?.analysis) ? POLL_MS : false),
  })

  const analysis = query.data?.analysis
  const stage = query.data ? `${requestId}:${analysis?.status}:${analysis?.attempts}` : null
  const seen = useRef<string | null>(null)
  useEffect(() => {
    if (!stage) return
    const changed = seen.current !== null && seen.current !== stage
    seen.current = stage
    if (!changed) return
    void queryClient.invalidateQueries({ queryKey: queryKeys.visits.all })
    void queryClient.invalidateQueries({ queryKey: queryKeys.queue() })
  }, [stage, queryClient])

  const reload = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.imaging.analysis(requestId) })

  const retry = useMutation({
    mutationFn: () => retryAnalysis(requestId),
    onSuccess: (next) => {
      queryClient.setQueryData(queryKeys.imaging.analysis(requestId), {
        analysis: next,
        escalatedAt: null,
      })
    },
    // 409: someone else already retried it; show what the server has now.
    onError: reload,
  })
  const escalate = useMutation({
    mutationFn: () => escalateAnalysis(requestId),
    onSuccess: reload,
  })

  return {
    query,
    retry: () => {
      escalate.reset()
      retry.mutate()
    },
    escalate: () => {
      retry.reset()
      escalate.mutate()
    },
    pending: retry.isPending
      ? ('retry' as const)
      : escalate.isPending
        ? ('escalate' as const)
        : undefined,
    saveError: retry.error ?? escalate.error,
    dismissError: () => {
      retry.reset()
      escalate.reset()
    },
  }
}
