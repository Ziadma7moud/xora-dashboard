import type { UseQueryResult } from '@tanstack/react-query'

/** What a dashboard card renders: skeleton, error state, or data (an empty list = empty state). */
export type CardView<T> = { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; data: T }

/** Demo override (keys L / E / 0) applied on top of the real query state. */
export type ForcedView = 'loading' | 'error' | 'empty' | null

/**
 * Last known data wins: when a refetch fails (e.g. offline) the card keeps showing what it had,
 * as in the Figma dashboard "Offline" frames.
 */
export function toView<T>(query: UseQueryResult<T>, forced: ForcedView, empty: T): CardView<T> {
  if (forced === 'loading') return { kind: 'loading' }
  if (forced === 'error') return { kind: 'error' }
  if (forced === 'empty') return { kind: 'ready', data: empty }
  if (query.data !== undefined) return { kind: 'ready', data: query.data }
  return query.isError ? { kind: 'error' } : { kind: 'loading' }
}
