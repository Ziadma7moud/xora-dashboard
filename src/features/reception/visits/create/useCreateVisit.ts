import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { createVisit, OpenVisitError, queryKeys } from '@/api'
import type { Visit, VisitSummary } from '@/types/models'

/**
 * Create ER visit mutations. A created visit must show up everywhere at once — Emergency Visits,
 * the dashboard, the patient's details and the queue — so every outcome invalidates all of them.
 */
export function useCreateVisit({ onOpenVisit }: { onOpenVisit: (visit: VisitSummary) => void }) {
  const queryClient = useQueryClient()
  const [result, setResult] = useState<Visit | null>(null)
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
      setResult(visit)
    },
    onError: (error) => {
      if (error instanceof OpenVisitError) {
        refreshAll()
        onOpenVisit(error.visit)
      } else {
        setFailed(true)
      }
    },
  })

  return {
    result,
    /** "Could not create the visit" (Figma 2550:50028). */
    failed,
    dismissFailure: () => setFailed(false),
    create: create.mutate,
    creating: create.isPending,
  }
}
