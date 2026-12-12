import { formatDate } from '@/lib/dates'
import { isOpenStatus } from '@/lib/visit'
import type {
  MedicalHistoryInput,
  Patient,
  PatientInput,
  PatientSummary,
  PatientUpdate,
  ReceptionDashboard,
  VisitSummary,
} from '@/types/models'
import { ApiError, request, requestAll, requestFile, requestPage } from './client'
import { API_MODE } from './config'

/** Filter chips on the Patient list (Figma 2447:16228). */
export type PatientFilter = 'all' | 'incomplete' | 'in-queue' | 'visited-today'

export type PatientListParams = {
  search?: string
  filter?: PatientFilter
  /** 1-based. */
  page?: number
  pageSize?: number
}

/** One Patient Table Row: the patient plus the date of the last finished visit. */
export type PatientListRow = PatientSummary & { lastVisitAt: string | null }

export type PatientListPage = { rows: PatientListRow[]; total: number }

/** KPI cards above the Patient list. */
export type PatientStats = {
  total: number
  registeredToday: number
  /** Start of the "registered today" window. */
  todaySince: string | null
  incomplete: number
}

/** GET /patients/{id}/visits — newest first. */
export const getPatientVisits = (id: string) =>
  request<VisitSummary[]>('GET', `/patients/${id}/visits`)

/**
 * An open visit does not count as "last visit": Figma lists Mona Said, who is waiting now, with
 * "02 Oct 2026" (2484:26399).
 */
async function withLastVisit(patient: PatientSummary): Promise<PatientListRow> {
  const visits = await getPatientVisits(patient.id)
  const finished = visits.find((v) => !isOpenStatus(v.status))
  return { ...patient, lastVisitAt: finished?.arrivalTime ?? null }
}

/** The contract has no list filter, so a filtered list is picked from the whole search result. */
async function filtered(search: string, filter: Exclude<PatientFilter, 'all'>) {
  const [patients, today] = await Promise.all([
    requestAll<PatientSummary>('/patients', { search }),
    filter === 'visited-today' ? requestAll<VisitSummary>('/visits', { date: 'today' }) : [],
  ])
  const visitedToday = new Set(today.map((v) => v.patient.id))
  return patients.filter((p) =>
    filter === 'incomplete'
      ? p.isIncomplete
      : filter === 'in-queue'
        ? p.hasOpenVisit
        : visitedToday.has(p.id),
  )
}

/** GET /patients?search=&page=&limit= — newest registrations first. */
export async function getPatientList({
  search = '',
  filter = 'all',
  page = 1,
  pageSize = 5,
}: PatientListParams = {}): Promise<PatientListPage> {
  let items: PatientSummary[]
  let total: number
  if (filter === 'all') {
    const result = await requestPage<PatientSummary>('/patients', {
      search,
      page,
      limit: pageSize,
    })
    items = result.items
    total = result.meta.total
  } else {
    const all = await filtered(search, filter)
    items = all.slice((page - 1) * pageSize, page * pageSize)
    total = all.length
  }
  return { rows: await Promise.all(items.map(withLastVisit)), total }
}

/**
 * Counted from GET /patients (the contract has no patient statistics), except "registered today",
 * which the dashboard counts from midnight in Cairo.
 */
export async function getPatientStats(): Promise<PatientStats> {
  const [patients, dashboard] = await Promise.all([
    requestAll<PatientSummary>('/patients'),
    request<ReceptionDashboard>('GET', '/dashboard/reception'),
  ])
  return {
    total: patients.length,
    registeredToday: dashboard.registeredToday,
    todaySince: dashboard.todaySince,
    incomplete: patients.filter((p) => p.isIncomplete).length,
  }
}

/** GET /patients/{id} */
export const getPatient = (id: string) => request<Patient>('GET', `/patients/${id}`)

/** Administrative paperwork listed on the Documents tab. */
export type PatientDocument = { id: string; name: string; addedAt: string }

/** Everything on Patient details besides the patient itself (visits, documents). */
export type PatientRecord = {
  /** Newest first. */
  visits: VisitSummary[]
  /** The open visit that blocks "Create ER visit" (Figma 2533:26662). */
  activeVisit: VisitSummary | null
  documents: PatientDocument[]
}

export async function getPatientRecord(id: string): Promise<PatientRecord> {
  const [patient, visits] = await Promise.all([getPatient(id), getPatientVisits(id)])
  return {
    visits,
    activeVisit: visits.find((v) => isOpenStatus(v.status)) ?? null,
    // Every registration produces the signed registration form.
    documents: [
      { id: `${id}-registration`, name: 'Registration form (PDF)', addedAt: patient.createdAt },
    ],
  }
}

/** GET /patients/{id}/registration-form — a PDF. The mock only has a plain text copy. */
export async function getRegistrationForm(id: string): Promise<Blob> {
  if (API_MODE === 'http') return requestFile(`/patients/${id}/registration-form`)
  const patient = await getPatient(id)
  const lines = [
    'Xora — Patient registration form (sample data)',
    '',
    `File number: ${patient.patientCode}`,
    `Registration date: ${formatDate(patient.createdAt)}`,
    `Full name: ${patient.fullName}`,
    `Date of birth: ${patient.dateOfBirth}`,
  ]
  return new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
}

/** PATCH /patients/{id} */
export const updatePatient = (id: string, input: PatientUpdate) =>
  request<Patient>('PATCH', `/patients/${id}`, { body: input })

/** PATCH /patients/{id}/medical-history — the doctor's part of the record. */
export const updateMedicalHistory = (id: string, input: MedicalHistoryInput) =>
  request<Patient>('PATCH', `/patients/${id}/medical-history`, { body: input })

/** 409 from POST /patients: the national ID already belongs to `existing` (Figma 2506:31427). */
export class DuplicatePatientError extends ApiError {
  readonly existing: Patient
  constructor(existing: Patient) {
    super('A patient with this national ID already exists.', 409, { code: 'CONFLICT' })
    this.name = 'DuplicatePatientError'
    this.existing = existing
  }
}

/** POST /patients */
export async function createPatient(input: PatientInput): Promise<Patient> {
  try {
    return await request<Patient>('POST', '/patients', { body: input })
  } catch (error) {
    if (error instanceof ApiError && error.status === 409 && error.existingPatientId) {
      throw new DuplicatePatientError(await getPatient(error.existingPatientId))
    }
    throw error
  }
}
