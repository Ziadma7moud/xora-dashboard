import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { getCase, queryKeys } from '@/api'
import { useCrumbStore } from '@/store/crumbStore'

/** How often an X-ray or AI result still on its way is checked. */
const PENDING_REFRESH_MS = 5000
/** `fileUrl` links stop working after an hour, so new ones are read well before that. */
const NEW_LINKS_MS = 30 * 60_000

/**
 * One case: visit, patient, X-rays, AI result and the doctor's documents. `crumb` is the text the
 * breadcrumb shows for the id ("ER-2026-00418", or the patient's name under Priority Queue).
 */
export function useCase(visitId: string, crumb: 'visit' | 'patient' = 'visit') {
  const query = useQuery({
    queryKey: queryKeys.doctor.case(visitId),
    queryFn: () => getCase(visitId),
    // New image links on every window focus would reload the pictures.
    refetchOnWindowFocus: false,
    refetchInterval: ({ state }) => {
      const status = state.data?.visit.status
      // The doctor can work on while a retried analysis runs.
      const running = state.data?.analysis?.status === 'processing'
      return status === 'waiting_xray' || status === 'ai_processing' || running
        ? PENDING_REFRESH_MS
        : NEW_LINKS_MS
    },
  })
  const visit = query.data?.visit
  const label = crumb === 'visit' ? visit?.visitCode : visit?.patient.fullName
  useEffect(() => {
    if (label) useCrumbStore.getState().setLabel(`${crumb}:${visitId}`, label)
  }, [crumb, visitId, label])
  return query
}
