/** The doctor's case (screens not built yet). */
import type {
  CaseBundle,
  Diagnosis,
  DiagnosisCode,
  DiagnosisInput,
  Prescription,
  PrescriptionInput,
  Report,
  ReportInput,
  Visit,
} from '@/types/models'
import { request } from './client'

/** GET /visits/{id}/case */
export const getCase = (visitId: string) => request<CaseBundle>('GET', `/visits/${visitId}/case`)

/** PUT /visits/{id}/diagnosis (`isDraft: true` = Save draft) */
export const saveDiagnosis = (visitId: string, body: DiagnosisInput) =>
  request<Diagnosis>('PUT', `/visits/${visitId}/diagnosis`, { body })

/** PUT /visits/{id}/report */
export const saveReport = (visitId: string, body: ReportInput) =>
  request<Report>('PUT', `/visits/${visitId}/report`, { body })

/** PUT /visits/{id}/prescription */
export const savePrescription = (visitId: string, body: PrescriptionInput) =>
  request<Prescription>('PUT', `/visits/${visitId}/prescription`, { body })

/** POST /visits/{id}/complete — needs diagnosis, report and disposition. */
export const completeVisit = (visitId: string) =>
  request<Visit>('POST', `/visits/${visitId}/complete`)

/** GET /diagnoses/codes */
export const getDiagnosisCodes = (search = '') =>
  request<DiagnosisCode[]>('GET', '/diagnoses/codes', { query: { search } })

/** GET /medications */
export const getMedications = (search = '') =>
  request<string[]>('GET', '/medications', { query: { search } })
