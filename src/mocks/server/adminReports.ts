/** Department overview and Reports & Statistics: counts only, never patient data. */
import { OPEN_STATUSES } from '@/config/queue'
import { db } from '@/store/db'
import type { Role } from '@/types/domain'
import type { DepartmentOverview, Stats } from '@/types/models'
import { ok, route } from './router'

/** Staff who were active this recently count as "on shift" (the back-end's `SHIFT_HOURS`). */
const SHIFT_HOURS = 12
const MINUTE = 60_000

const metric = (label: string, value: string | number) => ({ label, value: String(value) })
const counted = (n: number, thing: string) => `${n} ${thing}${n === 1 ? '' : 's'}`

/** A department has no cases of its own: its card shows the work of its biggest role. */
function cardFor(role: Role | null): Pick<DepartmentOverview, 'metrics' | 'note'> {
  const now = Date.now()
  const { visits, imagingRequests, analyses, patients, users } = db()
  const startOfDay = new Date().setHours(0, 0, 0, 0)
  const open = visits.filter((v) => OPEN_STATUSES.includes(v.status))
  const waiting = visits.filter((v) => v.status === 'waiting_doctor')
  const overdue = visits.filter(
    (v) =>
      (v.status === 'waiting_doctor' || v.status === 'called') &&
      v.dueAt !== null &&
      Date.parse(v.dueAt) <= now,
  ).length
  switch (role) {
    case 'doctor': {
      const minutes = waiting.reduce(
        (sum, v) => sum + (now - Date.parse(v.prioritySetAt ?? v.arrivalTime)) / MINUTE,
        0,
      )
      return {
        metrics: [
          metric('Active cases', open.length),
          metric('Avg. wait', `${waiting.length ? Math.round(minutes / waiting.length) : 0} min`),
        ],
        note: overdue ? counted(overdue, 'overdue patient') : undefined,
      }
    }
    case 'radiographer': {
      const failed = analyses.filter((a) => a.status === 'failed').length
      const todays = imagingRequests.filter((r) => Date.parse(r.requestedAt) >= startOfDay).length
      return { metrics: [metric('X-rays today', todays), metric('AI failed', failed)] }
    }
    case 'receptionist': {
      const registered = patients.filter((p) => Date.parse(p.createdAt) >= startOfDay).length
      return {
        metrics: [metric('Registered today', registered), metric('Open visits', open.length)],
      }
    }
    case 'admin': {
      const count = (status: string) => users.filter((u) => u.status === status).length
      return {
        metrics: [
          metric('Pending invites', count('invited')),
          metric('Inactive accounts', count('inactive')),
        ],
      }
    }
    default:
      return { metrics: [] }
  }
}

function overview() {
  const { users } = db()
  const shiftStart = Date.now() - SHIFT_HOURS * 60 * MINUTE
  const byId = new Map<string, { id: string; name: string }>()
  for (const { department } of users) if (department) byId.set(department.id, department)
  const departments: DepartmentOverview[] = [...byId.values()]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((department) => {
      const own = users.filter((u) => u.status === 'active' && u.department?.id === department.id)
      const countOf = (role: Role) => own.filter((u) => u.role === role).length
      const roles: Role[] = ['doctor', 'receptionist', 'radiographer', 'admin']
      const mainRole = own.length ? [...roles].sort((a, b) => countOf(b) - countOf(a))[0]! : null
      const { metrics, note } = cardFor(mainRole)
      return {
        ...department,
        load: note ? 'high' : 'normal',
        staffOnShift: own.filter((u) => u.lastActiveAt && Date.parse(u.lastActiveAt) >= shiftStart)
          .length,
        staffTotal: own.length,
        metrics,
        ...(note && { note }),
      }
    })
  return { updatedAt: new Date().toISOString(), departments }
}

/** A steady baseline per week so the chart has history; this week adds the visits in the DB. */
const BASE = [
  [18, 52, 188],
  [22, 61, 204],
  [16, 47, 173],
  [26, 66, 214],
]
const WAIT = { critical: 3, urgent: 12, normal: 34 }

function stats(weeks: number): Stats {
  const thisWeek = new Date()
  thisWeek.setHours(0, 0, 0, 0)
  thisWeek.setDate(thisWeek.getDate() - ((thisWeek.getDay() + 6) % 7))
  const items = Array.from({ length: weeks }, (_, i) => {
    const start = new Date(thisWeek)
    start.setDate(start.getDate() - 7 * (weeks - 1 - i))
    const [critical, urgent, normal] = BASE[i % BASE.length]!
    const own = db().visits.filter((v) => {
      const at = Date.parse(v.arrivalTime)
      return at >= start.getTime() && at < start.getTime() + 7 * 24 * 60 * MINUTE
    })
    const of = (p: string) => own.filter((v) => v.priority === p).length
    return {
      weekStart: start.toISOString().slice(0, 10),
      critical: critical! + of('critical'),
      urgent: urgent! + of('urgent'),
      normal: normal! + of('normal'),
    }
  })
  return { visitsPerWeek: items, averageWaitMinutes: WAIT }
}

export const adminReportRoutes = [
  route('GET', '/departments/overview', ['admin'], () => ok(overview())),
  route('GET', '/stats', ['admin'], ({ query }) => {
    const weeks = Math.min(12, Math.max(1, Number(query.weeks) || 4))
    return ok(stats(weeks))
  }),
]
