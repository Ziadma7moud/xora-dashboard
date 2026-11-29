import { useAuthStore } from '@/store/authStore'
import { db, useDb } from '@/store/db'
import type { AppNotification, Visit } from '@/types/models'
import { ApiError, mock } from './client'
import { toRequest, type ImagingRequest } from './imaging'

/** Imaging Request Details / Patient Verification: the request plus who verified or reported it. */
export type ImagingRequestDetails = ImagingRequest & {
  /** "Verified by Omar Nabil at 10:31" */
  verifiedByName: string | null
  /** Requesting doctor, notified of a mismatch ("Dr. Karim Adel will be notified"). */
  doctorName: string | null
}

const staffName = (id: string | undefined) => db().staff.find((s) => s.id === id)?.name ?? null

function findVisit(id: string): Visit {
  const visit = db().visits.find((v) => v.id === id)
  if (!visit) throw new ApiError('Imaging request not found.', 404)
  return visit
}

function save(id: string, change: (v: Visit) => Visit): Visit {
  let updated: Visit | undefined
  useDb.getState().update((d) => ({
    visits: d.visits.map((v) => (v.id === id ? (updated = change(v)) : v)),
  }))
  return updated!
}

const toDetails = (visit: Visit): ImagingRequestDetails => ({
  ...toRequest(visit),
  verifiedByName: staffName(visit.verification?.by),
  doctorName: staffName(visit.assignedDoctorId),
})

/** GET /imaging/requests/:id */
export function getImagingRequest(id: string): Promise<ImagingRequestDetails> {
  return mock(() => toDetails(findVisit(id)))
}

/** POST /imaging/requests/:id/verify — wristband and checklist match the request. */
export function confirmPatientIdentity(
  id: string,
  scannedId: string,
): Promise<ImagingRequestDetails> {
  return mock(() => {
    const visit = findVisit(id)
    if (scannedId.trim() !== visit.patientId)
      throw new ApiError(`${scannedId} belongs to a different patient.`, 409)
    const by = useAuthStore.getState().session?.userId ?? ''
    return toDetails(
      save(id, (v) => ({
        ...v,
        // A request paused by an earlier mismatch is ready for imaging again.
        status: v.status === 'missing-information' ? 'imaging-pending' : v.status,
        verification: { at: new Date().toISOString(), by },
        identityMismatch: undefined,
      })),
    )
  })
}

/**
 * POST /imaging/requests/:id/mismatch — pauses the request ("Missing information") and notifies
 * the reception desk and the requesting doctor so they can fix the patient record.
 */
export function reportIdentityMismatch(
  id: string,
  scannedId: string,
): Promise<ImagingRequestDetails> {
  return mock(() => {
    const visit = findVisit(id)
    const by = useAuthStore.getState().session?.userId ?? ''
    const at = new Date().toISOString()
    const updated = save(id, (v) => ({
      ...v,
      status: 'missing-information',
      verification: undefined,
      identityMismatch: { scannedId: scannedId.trim(), at, by },
    }))
    const patient = db().patients.find((p) => p.id === visit.patientId)
    const notify = (role: AppNotification['role']): AppNotification => ({
      id: `${role}-mismatch-${id}-${Date.now()}`,
      role,
      kind: 'attention',
      category: 'attention',
      title: 'Identity mismatch reported',
      message: `${patient?.name ?? visit.patientId} · ${id}: the wristband does not match the imaging request. Radiology paused the request.`,
      createdAt: at,
      read: false,
    })
    useDb.getState().update((d) => ({
      notifications: [notify('receptionist'), notify('doctor'), ...d.notifications],
    }))
    return toDetails(updated)
  })
}
