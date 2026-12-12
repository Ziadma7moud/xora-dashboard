import { useMutation } from '@tanstack/react-query'
import { useRef } from 'react'
import { takeCase } from '@/api'
import type { Visit } from '@/types/models'
import { useRefreshCases } from './useTakeCase'

/**
 * Saves one document of the case (diagnosis, report, prescription). The server accepts it only
 * from the doctor who took the case, so the case is taken first. Saves run one after the other: a
 * draft that is still on its way can never replace the final version.
 */
export function useCaseSave<TInput>(visit: Visit, save: (input: TInput) => Promise<unknown>) {
  const refresh = useRefreshCases()
  const last = useRef<Promise<unknown>>(Promise.resolve())
  return useMutation({
    mutationFn: (input: TInput) => {
      const run = last.current
        .catch(() => undefined)
        .then(() => takeCase(visit))
        .then(() => save(input))
      last.current = run
      return run
    },
    onSettled: () => refresh(),
  })
}
