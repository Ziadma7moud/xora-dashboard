import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getImagingRequest, queryKeys } from '@/api'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'

/**
 * One imaging request for the details and verification pages.
 * Demo keys: L loading · O offline · F next save fails.
 */
export function useImagingRequest(visitId: string) {
  const [forcedLoading, setForcedLoading] = useState(false)
  const query = useQuery({
    queryKey: queryKeys.imaging.detail(visitId),
    queryFn: () => getImagingRequest(visitId),
  })

  useDemoKeys({
    L: () => setForcedLoading((v) => !v),
    O: () => useDemoStore.getState().toggleOffline(),
    F: () => useDemoStore.getState().armFailure(),
  })

  return { query, loading: forcedLoading || query.isPending }
}
