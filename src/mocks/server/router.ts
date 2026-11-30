import type { Meta, Method, Query } from '@/api/transport/types'
import { db } from '@/store/db'
import type { ErrorCode, Role } from '@/types/domain'
import type { User } from '@/types/models'

const STATUS: Record<ErrorCode, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  AI_FAILED: 502,
  SERVER_ERROR: 500,
}

/** Becomes the `{ success: false, error }` envelope with the matching status code. */
export class HttpError extends Error {
  readonly code: ErrorCode
  readonly status: number
  readonly extra: { fields?: Record<string, string>; existingPatientId?: string }

  constructor(code: ErrorCode, message: string, extra: HttpError['extra'] = {}) {
    super(message)
    this.code = code
    this.status = STATUS[code]
    this.extra = extra
  }
}

export const notFound = (what: string) => new HttpError('NOT_FOUND', `${what} not found`)
export const conflict = (message: string) => new HttpError('CONFLICT', message)
export const invalid = (message: string, fields?: Record<string, string>) =>
  new HttpError('VALIDATION_ERROR', message, { fields })

/** Throws 400 listing every missing field. */
export function requireFields(body: object, names: string[]) {
  const values = body as Record<string, unknown>
  const missing = names.filter((n) => {
    const v = values[n]
    return v === undefined || v === null || (typeof v === 'string' && !v.trim())
  })
  if (missing.length) {
    throw invalid(
      `${missing[0]} is required`,
      Object.fromEntries(missing.map((n) => [n, 'required'])),
    )
  }
}

export type Context = {
  params: Record<string, string>
  query: Query
  body: unknown
  /** Signed-in staff member; public routes get `null`. */
  user: User | null
}

export type Result = { status?: number; data?: unknown; meta?: Meta }

export type Route = {
  method: Method
  /** Contract path, e.g. "/visits/{id}/assign". */
  path: string
  /** `x-roles` of the operation; `public` needs no token. */
  roles: Role[] | 'public'
  handler: (ctx: Context) => Result
}

export const route = (
  method: Method,
  path: string,
  roles: Route['roles'],
  handler: Route['handler'],
): Route => ({ method, path, roles, handler })

export const ALL_STAFF: Role[] = ['admin', 'receptionist', 'radiographer', 'doctor']

export const ok = (data?: unknown): Result => ({ status: 200, data })
export const created = (data: unknown): Result => ({ status: 201, data })
export const noContent = (): Result => ({ status: 204 })

/** `page` (from 1) and `limit` (default 20, max 100) with the `meta` block. */
export function paginate<T>(items: T[], query: Query): Result {
  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20))
  return {
    status: 200,
    data: items.slice((page - 1) * limit, page * limit),
    meta: { page, limit, total: items.length },
  }
}

export const tokenFor = (userId: string) => `mock-${userId}`

export function userOfToken(token: string | null): User | null {
  const user = db().users.find((u) => token === tokenFor(u.id))
  return user && user.status === 'active' ? user : null
}
