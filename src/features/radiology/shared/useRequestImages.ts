import { useQuery } from '@tanstack/react-query'
import { getRequestImages, queryKeys } from '@/api'
import type { ImagingRequest } from '@/types/models'

/** A `fileUrl` stops working after an hour, so new links are read well before that. */
const NEW_LINKS_MS = 30 * 60_000

/** The saved X-rays of a request. An upload invalidates them with the other visit reads. */
export function useRequestImages(request: Pick<ImagingRequest, 'id' | 'visitId'>) {
  return useQuery({
    queryKey: queryKeys.imaging.images(request.id),
    queryFn: () => getRequestImages(request),
    staleTime: NEW_LINKS_MS,
    refetchOnMount: 'always',
    // A new link would reload the picture every time the window is focused.
    refetchOnWindowFocus: false,
    refetchInterval: NEW_LINKS_MS,
  })
}
