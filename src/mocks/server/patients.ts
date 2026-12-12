import { db, useDb } from '@/store/db'
import type { MedicalHistoryInput, PatientInput, PatientUpdate } from '@/types/models'
import { newId } from '../ids'
import type { PatientRow } from '../rows'
import { created, HttpError, invalid, ok, paginate, requireFields, route } from './router'
import { findPatient, toPatient, toPatientSummary, toVisitSummary } from './views'
import { logActivity } from './activity'

const NATIONAL_ID = /^[0-9]{14}$/
const PHONE = /^01[0-9]{9}$/

const MEDICAL_HISTORY = [
  'bloodType',
  'currentMedications',
  'pregnancyStatus',
  'address',
  'pastSurgeries',
  'familyHistory',
  'smoking',
] as const

function checkPhones(input: PatientUpdate) {
  const fields: Record<string, string> = {}
  if (input.phone !== undefined && !PHONE.test(input.phone)) fields.phone = 'invalid'
  const contact = input.emergencyContact
  if (contact && !contact.name?.trim()) fields['emergencyContact.name'] = 'required'
  if (contact && !PHONE.test(contact.phone)) fields['emergencyContact.phone'] = 'invalid'
  if (Object.keys(fields).length) throw invalid('Check the contact details', fields)
}

const newestFirst = (a: PatientRow, b: PatientRow) => b.createdAt.localeCompare(a.createdAt)

/** Name, national ID, phone or PT code. */
function matches(p: PatientRow, search: string) {
  const q = search.trim().toLowerCase()
  const compact = q.replace(/\s/g, '')
  return (
    !q ||
    p.fullName.toLowerCase().includes(q) ||
    p.patientCode.toLowerCase().includes(q) ||
    !!p.nationalId?.includes(compact) ||
    !!p.phone?.includes(compact)
  )
}

/** Radiographers get the limited fields only. */
function viewFor(role: string, p: PatientRow) {
  const full = toPatient(p, { clinical: role === 'doctor' })
  if (role !== 'radiographer') return full
  const { id, patientCode, fullName, dateOfBirth, age, gender } = full
  return { id, patientCode, fullName, dateOfBirth, age, gender }
}

export const patientRoutes = [
  route('GET', '/patients', ['receptionist', 'doctor'], ({ query }) => {
    const rows = db()
      .patients.filter((p) => matches(p, String(query.search ?? '')))
      .sort(newestFirst)
    return paginate(rows.map(toPatientSummary), query)
  }),

  route('POST', '/patients', ['receptionist'], ({ body, user }) => {
    const input = body as PatientInput
    requireFields(input, [
      'nationalId',
      'fullName',
      'dateOfBirth',
      'gender',
      'phone',
      'emergencyContact',
    ])
    if (!NATIONAL_ID.test(input.nationalId)) {
      throw invalid('National ID must be 14 digits', { nationalId: 'invalid' })
    }
    checkPhones(input)
    const { patients } = db()
    const existing = patients.find((p) => p.nationalId === input.nationalId)
    if (existing) {
      throw new HttpError('CONFLICT', 'National ID already registered', {
        existingPatientId: existing.id,
      })
    }
    const last = Math.max(0, ...patients.map((p) => Number(p.patientCode.slice(3)) || 0))
    const patient: PatientRow = {
      ...input,
      id: newId(),
      patientCode: `PT-${String(last + 1).padStart(6, '0')}`,
      createdAt: new Date().toISOString(),
    }
    useDb.getState().update((d) => ({ patients: [...d.patients, patient] }))
    logActivity(user, 'patients', `Registered patient ${patient.patientCode}`)
    return created(toPatient(patient))
  }),

  route('GET', '/patients/{id}', ['receptionist', 'doctor', 'radiographer'], ({ params, user }) =>
    ok(viewFor(user!.role, findPatient(params.id!))),
  ),

  route('PATCH', '/patients/{id}', ['receptionist'], ({ params, body, user }) => {
    const input = body as PatientUpdate
    checkPhones(input)
    const current = findPatient(params.id!)
    // The national ID cannot change.
    const next: PatientRow = {
      ...current,
      fullName: input.fullName ?? current.fullName,
      dateOfBirth: input.dateOfBirth ?? current.dateOfBirth,
      gender: input.gender ?? current.gender,
      phone: input.phone ?? current.phone,
      emergencyContact: input.emergencyContact ?? current.emergencyContact,
      allergies: input.allergies ?? current.allergies,
      medicalConditions: input.medicalConditions ?? current.medicalConditions,
      address: (input.address ?? current.address) || undefined,
    }
    useDb
      .getState()
      .update((d) => ({ patients: d.patients.map((p) => (p.id === next.id ? next : p)) }))
    logActivity(user, 'patients', `Edited patient ${next.patientCode}`)
    return ok(toPatient(next))
  }),

  // The doctor's part of the record. An empty value clears the field.
  route('PATCH', '/patients/{id}/medical-history', ['doctor'], ({ params, body, user }) => {
    const input = body as MedicalHistoryInput
    const current = findPatient(params.id!)
    const sent = MEDICAL_HISTORY.filter((key) => input[key] !== undefined)
    if (!sent.length) throw invalid('Send at least one field', {})
    if (input.pregnancyStatus && current.gender === 'male') {
      throw invalid('pregnancyStatus does not apply to this patient', {
        pregnancyStatus: 'invalid',
      })
    }
    const changes = Object.fromEntries(sent.map((key) => [key, input[key]?.trim() || undefined]))
    const next = { ...current, ...changes } as PatientRow
    useDb
      .getState()
      .update((d) => ({ patients: d.patients.map((p) => (p.id === next.id ? next : p)) }))
    logActivity(user, 'patients', `Edited the medical history of patient ${next.patientCode}`)
    return ok(toPatient(next, { clinical: true }))
  }),

  route('GET', '/patients/{id}/visits', ['receptionist', 'doctor'], ({ params }) => {
    const patient = findPatient(params.id!)
    const visits = db()
      .visits.filter((v) => v.patientId === patient.id)
      .sort((a, b) => b.arrivalTime.localeCompare(a.arrivalTime))
    return ok(visits.map(toVisitSummary))
  }),
]
