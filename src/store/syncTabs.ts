import type { QueryClient } from '@tanstack/react-query'
import { useDb } from './db'

const DB_KEY = 'xora-db'

/**
 * Keeps the mock DB the same in every open tab: when another tab saves (e.g. Reception creates a
 * visit while Radiology is open next to it), reload the DB from localStorage and refetch the
 * screens. Returns the cleanup function. Not needed once the real API is in place.
 */
export function syncDbAcrossTabs(queryClient: QueryClient): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== DB_KEY) return
    void Promise.resolve(useDb.persist.rehydrate()).then(() => queryClient.invalidateQueries())
  }
  window.addEventListener('storage', onStorage)
  return () => window.removeEventListener('storage', onStorage)
}
