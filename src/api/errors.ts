import type { ErrorCode } from '@/types/domain'

/** The `error` object of the contract's `{ success: false, error }` envelope. */
export type ApiErrorBody = {
  code: ErrorCode
  message: string
  fields?: Record<string, string>
  existingPatientId?: string
}

/** Error thrown by the API layer. `status` is the HTTP status (0 = no connection). */
export class ApiError extends Error {
  readonly status: number
  readonly code: ErrorCode
  readonly fields?: Record<string, string>
  readonly existingPatientId?: string

  constructor(message: string, status = 500, body: Partial<Omit<ApiErrorBody, 'message'>> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = body.code ?? 'SERVER_ERROR'
    this.fields = body.fields
    this.existingPatientId = body.existingPatientId
  }
}

/** True when the request never got a usable answer (offline, timeout, 5xx). */
export function isNetworkError(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 0 || error.status >= 500)
}
