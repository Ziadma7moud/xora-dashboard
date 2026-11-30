import { useQuery } from '@tanstack/react-query'
import { getPatient, getPatientRecord, queryKeys, type PatientRecord } from '@/api'
import type { Patient } from '@/types/models'

/** Demo override (keys L / E / F) applied on top of the real query state. */
export type ForcedDetails = 'loading' | 'error' | 'medical-error' | null

export type DetailsView =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; patient: Patient; record: PatientRecord }

/**
 * Patient details data. The patient and its record (visits, documents) load together. Medical
 * information is part of the patient file; demo key F shows it as unavailable (Figma 2533:26548).
 */
export function usePatientDetails(id: string, forced: ForcedDetails) {
  const patient = useQuery({
    queryKey: queryKeys.patients.detail(id),
    queryFn: () => getPatient(id),
  })
  const record = useQuery({
    queryKey: queryKeys.patients.record(id),
    queryFn: () => getPatientRecord(id),
  })

  let view: DetailsView
  if (forced === 'loading') view = { kind: 'loading' }
  else if (forced === 'error') view = { kind: 'error' }
  else if (patient.data && record.data)
    view = { kind: 'ready', patient: patient.data, record: record.data }
  else if (patient.isError || record.isError) view = { kind: 'error' }
  else view = { kind: 'loading' }

  const medicalView: { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; data: Patient } =
    forced === 'medical-error' || (patient.isError && !patient.data)
      ? { kind: 'error' }
      : patient.data && forced !== 'loading'
        ? { kind: 'ready', data: patient.data }
        : { kind: 'loading' }

  return {
    view,
    /** The header keeps showing while the tab content fails (2525:23955). */
    cachedPatient: patient.data,
    medical: medicalView,
    lastUpdatedAt: Math.max(patient.dataUpdatedAt, record.dataUpdatedAt),
    refetch: () => {
      void patient.refetch()
      void record.refetch()
    },
    refetchMedical: () => void patient.refetch(),
  }
}
