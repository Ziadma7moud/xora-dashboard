import { useQuery } from '@tanstack/react-query'
import {
  getPatient,
  getPatientMedical,
  getPatientRecord,
  queryKeys,
  type PatientMedical,
  type PatientRecord,
} from '@/api'
import type { Patient } from '@/types/models'

/** Demo override (keys L / E / F) applied on top of the real query state. */
export type ForcedDetails = 'loading' | 'error' | 'medical-error' | null

export type DetailsView =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; patient: Patient; record: PatientRecord }

/**
 * Patient details data. The patient and its record (visits, documents) load together; medical
 * information loads on its own so it can fail without hiding the rest (Figma 2533:26548).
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
  const medical = useQuery({
    queryKey: queryKeys.patients.medical(id),
    queryFn: () => getPatientMedical(id),
  })

  let view: DetailsView
  if (forced === 'loading') view = { kind: 'loading' }
  else if (forced === 'error') view = { kind: 'error' }
  else if (patient.data && record.data)
    view = { kind: 'ready', patient: patient.data, record: record.data }
  else if (patient.isError || record.isError) view = { kind: 'error' }
  else view = { kind: 'loading' }

  const medicalView:
    { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; data: PatientMedical } =
    forced === 'medical-error' || (medical.isError && !medical.data)
      ? { kind: 'error' }
      : medical.data && forced !== 'loading'
        ? { kind: 'ready', data: medical.data }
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
      void medical.refetch()
    },
    refetchMedical: () => void medical.refetch(),
  }
}
