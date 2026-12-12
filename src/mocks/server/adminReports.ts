/** Department overview and Reports & Statistics: counts only, never patient data. */
import { OPEN_STATUSES } from '@/config/queue'
import { db } from '@/store/db'
import type { Role } from '@/types/domain'
import type { DepartmentOverview, Stats } from '@/types/models'
import { notFound, ok, route } from './router'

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

/** A visit belongs to a department when one of its staff worked on it. */
function visitsOf(departmentId: string | undefined) {
  const { visits, users, imagingRequests, images } = db()
  if (!departmentId) return visits
  if (!users.some((u) => u.department?.id === departmentId)) throw notFound('Department')
  const own = users.filter((u) => u.department?.id === departmentId)
  const staff = new Set(own.map((u) => u.id))
  // The rows name the creator and the uploader, not their ids.
  const names = new Set(own.map((u) => u.name))
  const uploads = new Set(
    images.filter((i) => names.has(i.uploadedBy)).map((i) => i.imagingRequestId),
  )
  const imaged = new Set(
    imagingRequests
      .filter((r) => staff.has(r.requestedById) || uploads.has(r.id))
      .map((r) => r.visitId),
  )
  return visits.filter(
    (v) => names.has(v.createdBy) || staff.has(v.assignedDoctorId ?? '') || imaged.has(v.id),
  )
}

function stats(weeks: number, departmentId?: string): Stats {
  const visits = visitsOf(departmentId)
  const ids = new Set(visits.map((v) => v.id))
  const requests = new Set(
    db()
      .imagingRequests.filter((r) => ids.has(r.visitId))
      .map((r) => r.id),
  )
  const finished = db().analyses.filter(
    (a) => requests.has(a.imagingRequestId) && (a.status === 'completed' || a.status === 'failed'),
  )
  const completed = finished.filter((a) => a.status === 'completed')
  const timed = completed.filter((a) => a.startedAt && a.completedAt)
  const spent = timed.reduce(
    (sum, a) => sum + Date.parse(a.completedAt!) - Date.parse(a.startedAt),
    0,
  )
  const overdue = visits.filter(
    (v) =>
      (v.status === 'waiting_doctor' || v.status === 'called') &&
      v.dueAt !== null &&
      Date.parse(v.dueAt) <= Date.now(),
  ).length
  const thisWeek = new Date()
  thisWeek.setHours(0, 0, 0, 0)
  thisWeek.setDate(thisWeek.getDate() - ((thisWeek.getDay() + 6) % 7))
  const items = Array.from({ length: weeks }, (_, i) => {
    const start = new Date(thisWeek)
    start.setDate(start.getDate() - 7 * (weeks - 1 - i))
    const [critical, urgent, normal] = BASE[i % BASE.length]!
    const own = visits.filter((v) => {
      const at = Date.parse(v.arrivalTime)
      return at >= start.getTime() && at < start.getTime() + 7 * 24 * 60 * MINUTE
    })
    const of = (p: string) => own.filter((v) => v.priority === p).length
    // A department has no made-up history: only its own visits.
    const base = departmentId ? 0 : 1
    return {
      weekStart: start.toISOString().slice(0, 10),
      critical: base * critical! + of('critical'),
      urgent: base * urgent! + of('urgent'),
      normal: base * normal! + of('normal'),
    }
  })
  return {
    visitsPerWeek: items,
    averageWaitMinutes: WAIT,
    overdueVisits: overdue,
    averageAnalysisSeconds: timed.length ? Math.round(spent / timed.length / 1000) : null,
    analysisCompletedPercent: finished.length
      ? Math.round((completed.length / finished.length) * 100)
      : null,
  }
}

export const adminReportRoutes = [
  route('GET', '/departments/overview', ['admin'], () => ok(overview())),
  route('GET', '/stats', ['admin'], ({ query }) => {
    const weeks = Math.min(12, Math.max(1, Number(query.weeks) || 4))
    return ok(stats(weeks, query.departmentId ? String(query.departmentId) : undefined))
  }),
]
