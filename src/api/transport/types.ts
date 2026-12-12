import type { ApiErrorBody } from '../errors'

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
export type Query = Record<string, string | number | boolean | undefined>

/** One call in the shape of the contract, whatever carries it. */
export type TransportRequest = {
  method: Method
  /** Contract path with ids filled in, e.g. "/visits/6660a2.../assign". */
  path: string
  query?: Query
  /** JSON body, or `FormData` for the multipart image upload. */
  body?: unknown
  token: string | null
  /** Made on its own while nobody is at the screen: it must not keep the session alive. */
  idle?: boolean
  /** Aborts the call, e.g. "Cancel upload". */
  signal?: AbortSignal
}

export type Meta = { page: number; limit: number; total: number }

export type Envelope =
  { success: true; data?: unknown; meta?: Meta } | { success: false; error: ApiErrorBody }

/** `body` is `null` for 204 responses. */
export type TransportResponse = { status: number; body: Envelope | null }

export type Transport = (request: TransportRequest) => Promise<TransportResponse>
