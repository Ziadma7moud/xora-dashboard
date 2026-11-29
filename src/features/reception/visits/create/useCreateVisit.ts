import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import {
  addVisitToQueue,
  createVisit,
  OpenVisitError,
  queryKeys,
  QueueNotUpdatedError,
} from '@/api'
import type { Visit } from '@/types/models'

/** Outcome card after "Confirm visit": created, or saved but not queued yet. */
export type CreateResult = { visit: Visit; queued: boolean }

/**
 * Create ER visit mutations. A created visit must show up everywhere at once — Emergency Visits,
 * the dashboard, the patient's details and the queue — so every outcome invalidates all of them.
 */
export function useCreateVisit({ onOpenVisit }: { onOpenVisit: (visitId: string) => void }) {
  const queryClient = useQueryClient()
  const [result, setResult] = useState<CreateResult | null>(null)
  const [failed, setFailed] = useState(false)

  const refreshAll = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.visits.all })
    void queryClient.invalidateQueries({ queryKey: queryKeys.patients.all })
    void queryClient.invalidateQueries({ queryKey: queryKeys.receptionDashboard.all })
    void queryClient.invalidateQueries({ queryKey: queryKeys.queue() })
  }

  const create = useMutation({
    mutationFn: createVisit,
    onMutate: () => setFailed(false),
    onSuccess: (visit) => {
      refreshAll()
      setResult({ visit, queued: true })
    },
    onError: (error) => {
      if (error instanceof QueueNotUpdatedError) {
        refreshAll()
        setResult({ visit: error.visit, queued: false })
      } else if (error instanceof OpenVisitError) {
        refreshAll()
        onOpenVisit(error.visitId)
      } else {
        setFailed(true)
      }
    },
  })

  const retryQueue = useMutation({
    mutationFn: addVisitToQueue,
    onSuccess: (visit) => {
      refreshAll()
      setResult({ visit, queued: true })
    },
  })

  return {
    result,
    /** "Could not create the visit" (Figma 2550:50028). */
    failed,
    dismissFailure: () => setFailed(false),
    create: create.mutate,
    creating: create.isPending,
    retryQueue: () => result && retryQueue.mutate(result.visit.id),
    retryingQueue: retryQueue.isPending,
  }
}
