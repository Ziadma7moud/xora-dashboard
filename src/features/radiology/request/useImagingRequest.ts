import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { getImagingRequest, queryKeys } from '@/api'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { useCrumbStore } from '@/store/crumbStore'

/**
 * One imaging request for the details and verification pages.
 * Demo keys: L loading · O offline · F next save fails.
 */
export function useImagingRequest(requestId: string) {
  const [forcedLoading, setForcedLoading] = useState(false)
  const query = useQuery({
    queryKey: queryKeys.imaging.detail(requestId),
    queryFn: () => getImagingRequest(requestId),
  })
  const setLabel = useCrumbStore((s) => s.setLabel)
  const code = query.data?.visitCode
  useEffect(() => {
    if (code) setLabel(requestId, code)
  }, [requestId, code, setLabel])

  useDemoKeys({
    L: () => setForcedLoading((v) => !v),
    O: () => useDemoStore.getState().toggleOffline(),
    F: () => useDemoStore.getState().armFailure(),
  })

  return { query, loading: forcedLoading || query.isPending }
}
