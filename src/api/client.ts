import { useDemoStore } from '@/demo/demoStore'
import { mockTransport } from '@/mocks/server'
import { useAuthStore } from '@/store/authStore'
import { API_MODE, API_URL } from './config'
import { ApiError } from './errors'
import { userIsIdle } from './idle'
import { download, httpTransport } from './transport/http'
import type { Meta, Method, Query, TransportRequest } from './transport/types'

export { ApiError, isNetworkError } from './errors'

const transport = API_MODE === 'http' ? httpTransport(API_URL) : mockTransport

/** Largest page the contract allows ("limit: default 20, max 100"). */
const MAX_LIMIT = 100

type Options = { query?: Query; body?: unknown; signal?: AbortSignal }

/** Demo switches: pretend the connection dropped (key O) or the server failed (key F). */
export function simulatedFailure() {
  const demo = useDemoStore.getState()
  if ((typeof navigator !== 'undefined' && navigator.onLine === false) || demo.offline) {
    throw new ApiError('You are offline. Check your connection and try again.', 0)
  }
  if (demo.consumeFailure()) throw new ApiError('The server could not be reached.', 503)
}

async function send(method: Method, path: string, { query, body, signal }: Options = {}) {
  const token = useAuthStore.getState().session?.token ?? null
  const idle = userIsIdle()
  const request: TransportRequest = { method, path, query, body, token, signal, idle }
  simulatedFailure()
  const response = await transport(request)

  if (response.body?.success === false || response.status >= 400) {
    // An expired or revoked token ends the session; the route guard then shows the login page.
    if (response.status === 401 && token) useAuthStore.getState().signOut()
    const error = response.body?.success === false ? response.body.error : undefined
    throw new ApiError(
      error?.message ?? 'The request could not be completed.',
      response.status,
      error,
    )
  }
  return response.body?.success ? response.body : null
}

/** A file download. Only the real API has files: the mock builds its own. */
export async function requestFile(path: string, query?: Query): Promise<Blob> {
  const token = useAuthStore.getState().session?.token ?? null
  simulatedFailure()
  const response = await download(API_URL, path, token, query)
  if (response.status === 401 && token) useAuthStore.getState().signOut()
  if (!response.ok) throw new ApiError('The file could not be opened.', response.status)
  return response.blob()
}

/** One call; resolves with the envelope's `data`. */
export async function request<T = void>(
  method: Method,
  path: string,
  options?: Options,
): Promise<T> {
  const body = await send(method, path, options)
  return body?.data as T
}

export type Page<T> = { items: T[]; meta: Meta }

/** One page of a list endpoint with its `meta`. */
export async function requestPage<T>(path: string, query?: Query): Promise<Page<T>> {
  const body = await send('GET', path, { query })
  const items = (body?.data ?? []) as T[]
  return { items, meta: body?.meta ?? { page: 1, limit: items.length, total: items.length } }
}

/** Every page of a list endpoint — for views that filter or count on the client. */
export async function requestAll<T>(path: string, query: Query = {}): Promise<T[]> {
  const items: T[] = []
  for (let page = 1; ; page += 1) {
    const result = await requestPage<T>(path, { ...query, page, limit: MAX_LIMIT })
    items.push(...result.items)
    if (result.items.length === 0 || items.length >= result.meta.total) return items
  }
}
