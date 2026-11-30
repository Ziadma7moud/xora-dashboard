import { OPEN_STATUSES } from '@/config/queue'
import { isOpenStatus, isReadyVisit } from '@/lib/visit'
import type { QueueResponse, VisitSummary } from '@/types/models'
import { request, requestAll, requestPage } from './client'
import { getSeenAt } from './visits'

/** Filter chips on Emergency Visits (Figma 2447:18832). */
export type VisitFilter = 'all' | 'awaiting' | 'ready' | 'completed-today'

export type VisitListParams = { filter?: VisitFilter; page?: number; pageSize?: number }

/** `seenAt` stops the waiting timer ("Seen after 01:40"). */
export type VisitListRow = VisitSummary & { seenAt: string | null }

export type VisitListPage = {
  rows: VisitListRow[]
  total: number
  /** Chip counts: "Awaiting priority (2)", "Ready for the doctor (4)", "Completed today (9)". */
  counts: Record<Exclude<VisitFilter, 'all'>, number>
}

/** KPI cards above the visits table. */
export type VisitStats = { active: number; awaiting: number; completedToday: number }

const FILTERS: Record<VisitFilter, (v: VisitSummary) => boolean> = {
  all: () => true,
  awaiting: (v) => isOpenStatus(v.status) && !isReadyVisit(v),
  ready: isReadyVisit,
  'completed-today': (v) => v.status === 'completed',
}

/** The list covers today: visits that arrived today plus any still open from earlier. */
async function listedVisits(): Promise<VisitSummary[]> {
  const groups = await Promise.all([
    requestAll<VisitSummary>('/visits', { date: 'today' }),
    ...OPEN_STATUSES.map((status) => requestAll<VisitSummary>('/visits', { status })),
  ])
  const unique = new Map(groups.flat().map((v) => [v.id, v]))
  return [...unique.values()].sort((a, b) => b.arrivalTime.localeCompare(a.arrivalTime))
}

/** GET /visits — newest arrivals first. */
export async function getVisitList({
  filter = 'all',
  page = 1,
  pageSize = 6,
}: VisitListParams = {}): Promise<VisitListPage> {
  const listed = await listedVisits()
  const matching = listed.filter(FILTERS[filter])
  const rows = await Promise.all(
    matching
      .slice((page - 1) * pageSize, page * pageSize)
      .map(async (v) => ({ ...v, seenAt: await getSeenAt(v.id, v.status) })),
  )
  const count = (f: VisitFilter) => listed.filter(FILTERS[f]).length
  return {
    rows,
    total: matching.length,
    counts: {
      awaiting: count('awaiting'),
      ready: count('ready'),
      'completed-today': count('completed-today'),
    },
  }
}

/** Completed visits that arrived today. */
export async function getCompletedToday(): Promise<number> {
  const result = await requestPage<VisitSummary>('/visits', {
    status: 'completed',
    date: 'today',
    limit: 1,
  })
  return result.meta.total
}

/** GET /queue counts + completed today — the same figures as the Receptionist dashboard. */
export async function getVisitStats(): Promise<VisitStats> {
  const [queue, completedToday] = await Promise.all([
    request<QueueResponse>('GET', '/queue'),
    getCompletedToday(),
  ])
  return { active: queue.counts.all, awaiting: queue.counts.awaiting, completedToday }
}
