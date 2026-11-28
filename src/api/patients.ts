import { db, useDb } from '@/store/db'
import type { Patient } from '@/types/models'
import { ApiError, mock } from './client'

/** GET /patients?search= */
export function getPatients(search = ''): Promise<Patient[]> {
  return mock(() => {
    const q = search.trim().toLowerCase()
    return db()
      .patients.filter(
        (p) => !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q),
      )
      .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt))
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

export type NewPatient = Omit<Patient, 'id' | 'registeredAt'>

/** POST /patients */
export function createPatient(input: NewPatient): Promise<Patient> {
  return mock(() => {
    const { patients } = db()
    const lastNumber = Math.max(...patients.map((p) => Number(p.id.slice(3))))
    const patient: Patient = {
      ...input,
      id: `PT-${String(lastNumber + 1).padStart(6, '0')}`,
      registeredAt: new Date().toISOString(),
    }
    useDb.getState().update((d) => ({ patients: [...d.patients, patient] }))
    return patient
  })
}
