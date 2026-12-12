/**
 * The mock back-end: the contract (`docs/api/openapi.yaml`) answered in the browser from the
 * Zustand database, with the same paths, status codes and envelopes as the real API.
 * Not mocked: the patient app.
 */
import { ApiError } from '@/api/errors'
import type { Envelope, Transport, TransportRequest } from '@/api/transport/types'
import { adminRoutes } from './admin'
import { adminReportRoutes } from './adminReports'
import { adminSettingsRoutes } from './adminSettings'
import { authRoutes } from './auth'
import { clinicalRoutes } from './clinical'
import { dashboardRoutes } from './dashboards'
import { runDueAnalyses } from './effects'
import { imagingRoutes } from './imaging'
import { imagingDoctorRoutes } from './imagingDoctor'
import { imagingProblemRoutes } from './imagingProblems'
import { patientRoutes } from './patients'
import { HttpError, userOfToken, type Route } from './router'
import { visitRoutes } from './visits'

const allRoutes = (): Route[] => [
  ...authRoutes,
  ...adminRoutes,
  ...adminReportRoutes,
  ...adminSettingsRoutes,
  ...patientRoutes,
  ...visitRoutes,
  ...imagingRoutes,
  ...imagingProblemRoutes,
  ...imagingDoctorRoutes,
  ...clinicalRoutes,
  ...dashboardRoutes,
]

function match(pattern: string, path: string): Record<string, string> | null {
  const expected = pattern.split('/')
  const actual = path.split('/')
  if (expected.length !== actual.length) return null
  const params: Record<string, string> = {}
  for (const [i, part] of expected.entries()) {
    if (part.startsWith('{')) params[part.slice(1, -1)] = actual[i]!
    else if (part !== actual[i]) return null
  }
  return params
}

/** Answers one request at once. */
function handle({ method, path, query = {}, body, token }: TransportRequest) {
  for (const route of allRoutes()) {
    if (route.method !== method) continue
    const params = match(route.path, path)
    if (!params) continue
    let user = null
    if (route.roles !== 'public') {
      user = userOfToken(token)
      if (!user) throw new HttpError('UNAUTHORIZED', 'Session expired. Sign in again.')
      if (!route.roles.includes(user.role)) {
        throw new HttpError('FORBIDDEN', 'Your role is not allowed to do this')
      }
    }
    return route.handler({ params, query, body, user })
  }
  throw new HttpError('NOT_FOUND', `${method} ${path} is not mocked`)
}

/** Fake network latency, 600–1200 ms (CLAUDE.md). */
const latency = () => new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 600))

export const mockTransport: Transport = async (request) => {
  await latency()
  // A cancelled call never reaches the "server", as with an aborted fetch.
  if (request.signal?.aborted) throw new ApiError('The request was cancelled.', 0)
  runDueAnalyses()
  try {
    const { status = 200, data, meta } = handle(request)
    if (status === 204) return { status, body: null }
    const body: Envelope = { success: true, data, meta }
    return { status, body: structuredClone(body) }
  } catch (error) {
    if (!(error instanceof HttpError)) throw error
    return {
      status: error.status,
      body: {
        success: false,
        error: { code: error.code, message: error.message, ...error.extra },
      },
    }
  }
}
