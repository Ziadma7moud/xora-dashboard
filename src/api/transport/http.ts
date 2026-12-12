import { ApiError } from '../errors'
import type { Envelope, Query, Transport } from './types'

const TIMEOUT_MS = 15_000

function urlOf(base: string, { path, query }: { path: string; query?: Query }): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  // The back-end rejects reserved characters in a query: a space must be %20 (not "+"), "*" %2A.
  const search = params.toString().replace(/\+/g, '%20').replace(/\*/g, '%2A')
  return `${base.replace(/\/$/, '')}${path}${search ? `?${search}` : ''}`
}

const isEnvelope = (value: unknown): value is Envelope =>
  typeof value === 'object' && value !== null && 'success' in value

/** A file (PDF) from the API: the answer is the file itself, not the JSON envelope. */
export async function download(baseUrl: string, path: string, token: string | null, query?: Query) {
  try {
    return await fetch(urlOf(baseUrl, { path, query }), {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch {
    throw new ApiError('The server could not be reached.', 0)
  }
}

/** `fetch` against the Node API (or the Prism mock) at `baseUrl`. */
export function httpTransport(baseUrl: string): Transport {
  return async (request) => {
    const { method, body, token, signal } = request
    const multipart = body instanceof FormData
    const headers: Record<string, string> = { Accept: 'application/json' }
    if (token) headers.Authorization = `Bearer ${token}`
    if (request.idle) headers['X-Xora-Idle'] = '1'
    if (body !== undefined && !multipart) headers['Content-Type'] = 'application/json'

    let response: Response
    try {
      response = await fetch(urlOf(baseUrl, request), {
        method,
        headers,
        body: body === undefined ? undefined : multipart ? body : JSON.stringify(body),
        signal: signal
          ? AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)])
          : AbortSignal.timeout(TIMEOUT_MS),
      })
    } catch {
      if (signal?.aborted) throw new ApiError('The request was cancelled.', 0)
      throw new ApiError('The server could not be reached.', 0)
    }

    if (response.status === 204) return { status: 204, body: null }
    const json: unknown = await response.json().catch(() => null)
    if (isEnvelope(json)) return { status: response.status, body: json }
    // A 401 from a proxy still ends the session.
    if (response.status === 401) return { status: 401, body: null }
    // Not our envelope: a proxy page, or a server that is not following the contract.
    throw new ApiError(
      'The server sent an unexpected response.',
      response.ok ? 502 : response.status,
    )
  }
}
