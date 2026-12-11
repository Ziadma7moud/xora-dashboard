import { missingDetails } from '@/lib/patientRecord'
import type { PatientSummary, ReceptionDashboard } from '@/types/models'
import { request, requestAll } from './client'
import { getPatient } from './patients'
import { getCompletedToday } from './visitList'

/** KPI figures on the Receptionist dashboard (Figma 2295:20700). */
export type ReceptionStats = {
  registeredToday: number
  /** Start of the "registered today" window. */
  todaySince: string | null
  /** Every visit in the queue: ready for the doctor + awaiting priority. */
  activeVisits: number
  criticalCases: number
  completedToday: number
}

/** A patient record with missing details ("Pending tasks" card). */
export type PendingTask = { patient: PatientSummary; missing: string }

/** GET /dashboard/reception */
const getDashboard = () => request<ReceptionDashboard>('GET', '/dashboard/reception')

export async function getReceptionStats(): Promise<ReceptionStats> {
  const [dashboard, completedToday] = await Promise.all([getDashboard(), getCompletedToday()])
  return {
    registeredToday: dashboard.registeredToday,
    todaySince: dashboard.todaySince,
    activeVisits: dashboard.queueCounts.all,
    criticalCases: dashboard.queueCounts.critical,
    completedToday,
  }
}

export async function getRecentRegistrations(): Promise<PatientSummary[]> {
  return (await getDashboard()).recentRegistrations
}

/** Incomplete records, oldest first; the patient file says which detail is missing. */
export async function getPendingTasks(limit?: number): Promise<PendingTask[]> {
  const patients = await requestAll<PatientSummary>('/patients')
  const incomplete = patients
    .filter((p) => p.isIncomplete)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .slice(0, limit)
  return Promise.all(
    incomplete.map(async (patient) => ({
      patient,
      missing: missingDetails(await getPatient(patient.id))[0] ?? 'A detail',
    })),
  )
}
