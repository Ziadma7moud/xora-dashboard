import { ACTIVE_VISIT } from '@/config/queue'
import { daysAgo } from '@/lib/dates'
import { missingDetails } from '@/lib/patientRecord'
import { useAuthStore } from '@/store/authStore'
import { db, useDb } from '@/store/db'
import type { EmergencyContact, Patient, Visit } from '@/types/models'
import { ApiError, mock } from './client'

/** Filter chips on the Patient list (Figma 2447:16228). */
export type PatientFilter = 'all' | 'incomplete' | 'in-queue' | 'visited-today'

export type PatientListParams = {
  search?: string
  filter?: PatientFilter
  /** 1-based. */
  page?: number
  pageSize?: number
}

/** One Patient Table Row: the patient plus what the list derives from their visits. */
export type PatientListRow = Patient & {
  /**
   * Arrival time of the newest finished visit (`null` = none yet: "—"). An open visit does not
   * count: Figma lists Mona Said, who is waiting now, with "02 Oct 2026" (2484:26399).
   */
  lastVisitAt: string | null
  inActiveQueue: boolean
  /** Any visit (open or finished) arrived today — the "Visited today" filter. */
  visitedToday: boolean
}

export type PatientListPage = { rows: PatientListRow[]; total: number }

/** KPI cards above the Patient list. */
export type PatientStats = { total: number; registeredToday: number; incomplete: number }

const isToday = (iso?: string | null) => !!iso && daysAgo(iso) === 0
const compact = (s: string) => s.replace(/\s/g, '').toLowerCase()

function visitsOf(patientId: string, visits: Visit[]): Visit[] {
  return visits
    .filter((v) => v.patientId === patientId)
    .sort((a, b) => b.arrivedAt.localeCompare(a.arrivedAt))
}

function toRow(patient: Patient, visits: Visit[]): PatientListRow {
  const own = visitsOf(patient.id, visits)
  const isOpen = (v: Visit) => ACTIVE_VISIT.includes(v.status)
  return {
    ...patient,
    lastVisitAt: own.find((v) => !isOpen(v))?.arrivedAt ?? null,
    inActiveQueue: own.some(isOpen),
    visitedToday: own.some((v) => isToday(v.arrivedAt)),
  }
}

/** Name, patient ID, national ID or phone number ("try the national ID or phone number"). */
function matches(patient: Patient, search: string): boolean {
  const q = search.trim().toLowerCase()
  if (!q) return true
  return (
    patient.name.toLowerCase().includes(q) ||
    patient.id.toLowerCase().includes(q) ||
    (!!patient.nationalId && patient.nationalId.includes(compact(q))) ||
    (!!patient.phone && compact(patient.phone).includes(compact(q)))
  )
}

const FILTERS: Record<PatientFilter, (row: PatientListRow) => boolean> = {
  all: () => true,
  incomplete: (row) => row.missing.length > 0,
  'in-queue': (row) => row.inActiveQueue,
  'visited-today': (row) => row.visitedToday,
}

/** GET /patients?search=&filter=&page=&pageSize= — newest registrations first. */
export function getPatientList({
  search = '',
  filter = 'all',
  page = 1,
  pageSize = 5,
}: PatientListParams = {}): Promise<PatientListPage> {
  return mock(() => {
    const { patients, visits } = db()
    const rows = patients
      .filter((p) => matches(p, search))
      .map((p) => toRow(p, visits))
      .filter(FILTERS[filter])
      .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt))
    return { rows: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length }
  })
}

/** GET /patients/stats */
export function getPatientStats(): Promise<PatientStats> {
  return mock(() => {
    const { patients } = db()
    return {
      total: patients.length,
      registeredToday: patients.filter((p) => isToday(p.registeredAt)).length,
      incomplete: patients.filter((p) => p.missing.length > 0).length,
    }
  })
}

/** GET /patients/:id */
export function getPatient(id: string): Promise<Patient> {
  return mock(() => {
    const patient = db().patients.find((p) => p.id === id)
    if (!patient) throw new ApiError('Patient not found.', 404)
    return patient
  })
}

/** Administrative paperwork listed on the Documents tab. */
export type PatientDocument = { id: string; name: string; addedAt: string }

/** Everything on Patient details besides the patient itself (visits, activity, documents). */
export type PatientRecord = {
  /** Newest first. */
  visits: Visit[]
  /** The open visit that blocks "Create ER visit" (Figma 2533:26662). */
  activeVisit: Visit | null
  registeredBy: { name: string; title: string } | null
  documents: PatientDocument[]
}

/** GET /patients/:id/record */
export function getPatientRecord(id: string): Promise<PatientRecord> {
  return mock(() => {
    const { patients, visits, staff } = db()
    const patient = patients.find((p) => p.id === id)
    if (!patient) throw new ApiError('Patient not found.', 404)
    const own = visitsOf(id, visits)
    const registrar = staff.find((s) => s.id === patient.registeredBy)
    return {
      visits: own,
      activeVisit: own.find((v) => ACTIVE_VISIT.includes(v.status)) ?? null,
      registeredBy: registrar ? { name: registrar.name, title: registrar.title } : null,
      // Every registration produces the signed registration form.
      documents: [
        {
          id: `${id}-registration`,
          name: 'Registration form (PDF)',
          addedAt: patient.registeredAt,
        },
      ],
    }
  })
}

/** Medical information recorded at registration (loaded separately; may be unavailable). */
export type PatientMedical = { allergies: string; conditions: string }

/** GET /patients/:id/medical */
export function getPatientMedical(id: string): Promise<PatientMedical> {
  return mock(() => {
    const patient = db().patients.find((p) => p.id === id)
    if (!patient) throw new ApiError('Patient not found.', 404)
    return { allergies: patient.allergies ?? '', conditions: patient.conditions ?? '' }
  })
}

/** Fields reception may change (Figma Edit Patient 4168:33205). National ID is read-only. */
export type PatientUpdate = {
  name: string
  dateOfBirth: string
  sex: Patient['sex']
  phone: string
  emergencyContact: EmergencyContact
}

/** PATCH /patients/:id */
export function updatePatient(id: string, input: PatientUpdate): Promise<Patient> {
  return mock(() => {
    let updated: Patient | undefined
    useDb.getState().update((d) => ({
      patients: d.patients.map((p) => {
        if (p.id !== id) return p
        const next = { ...p, ...input }
        updated = { ...next, missing: missingDetails(next), updatedAt: new Date().toISOString() }
        return updated
      }),
    }))
    if (!updated) throw new ApiError('Patient not found.', 404)
    return updated
  })
}

/** What reception enters on Register new patient (Figma 2491:29729). */
export type NewPatient = Omit<
  Patient,
  'id' | 'registeredAt' | 'missing' | 'registeredBy' | 'updatedAt'
>

/** 409 from POST /patients: the national ID already belongs to `existing` (Figma 2506:31427). */
export class DuplicatePatientError extends ApiError {
  readonly existing: Patient
  constructor(existing: Patient) {
    super('A patient with this national ID already exists.', 409)
    this.name = 'DuplicatePatientError'
    this.existing = existing
  }
}

/** POST /patients — the signed-in receptionist is the registrar (the server reads it from the session). */
export function createPatient(input: NewPatient): Promise<Patient> {
  return mock(() => {
    const { patients } = db()
    const existing = input.nationalId
      ? patients.find((p) => p.nationalId === input.nationalId)
      : undefined
    if (existing) throw new DuplicatePatientError(structuredClone(existing))
    const lastNumber = Math.max(0, ...patients.map((p) => Number(p.id.slice(3)) || 0))
    const patient: Patient = {
      ...input,
      id: `PT-${String(lastNumber + 1).padStart(6, '0')}`,
      missing: missingDetails(input),
      registeredAt: new Date().toISOString(),
      registeredBy: useAuthStore.getState().session?.userId,
    }
    useDb.getState().update((d) => ({ patients: [...d.patients, patient] }))
    return patient
  })
}
