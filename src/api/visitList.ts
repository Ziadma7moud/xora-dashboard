import { db } from '@/store/db'
import type { Visit } from '@/types/models'
import { mock } from './client'
import {
  awaitingVisits,
  isAwaiting,
  isCompletedToday,
  isOpen,
  isReady,
  isToday,
  readyVisits,
} from './visitFilters'
import { withPatient, type VisitWithPatient } from './visits'

/** Filter chips on Emergency Visits (Figma 2447:18832). */
export type VisitFilter = 'all' | 'awaiting' | 'ready' | 'completed-today'

export type VisitListParams = { filter?: VisitFilter; page?: number; pageSize?: number }

export type VisitListPage = {
  rows: VisitWithPatient[]
  total: number
  /** Chip counts: "Awaiting priority (2)", "Ready for the doctor (4)", "Completed today (9)". */
  counts: Record<Exclude<VisitFilter, 'all'>, number>
}

/** KPI cards above the visits table. */
export type VisitStats = { active: number; awaiting: number; completedToday: number }

const FILTERS: Record<VisitFilter, (v: Visit) => boolean> = {
  all: () => true,
  awaiting: isAwaiting,
  ready: isReady,
  'completed-today': isCompletedToday,
}

/** The list covers today: visits that arrived today plus any still open from earlier. */
const isListed = (v: Visit) => isToday(v.arrivedAt) || isOpen(v)

/** GET /visits?filter=&page=&pageSize= — newest arrivals first. */
export function getVisitList({
  filter = 'all',
  page = 1,
  pageSize = 6,
}: VisitListParams = {}): Promise<VisitListPage> {
  return mock(() => {
    const listed = db().visits.filter(isListed)
    const rows = listed
      .filter(FILTERS[filter])
      .sort((a, b) => b.arrivedAt.localeCompare(a.arrivedAt))
    return {
      rows: rows.slice((page - 1) * pageSize, page * pageSize).map(withPatient),
      total: rows.length,
      counts: {
        awaiting: listed.filter(isAwaiting).length,
        ready: listed.filter(isReady).length,
        'completed-today': listed.filter(isCompletedToday).length,
      },
    }
  })
}

/** GET /visits/stats — same "active visits" figure as the Receptionist dashboard. */
export function getVisitStats(): Promise<VisitStats> {
  return mock(() => {
    const { visits } = db()
    const awaiting = awaitingVisits(visits).length
    return {
      active: readyVisits(visits).length + awaiting,
      awaiting,
      completedToday: visits.filter(isCompletedToday).length,
    }
  })
}
