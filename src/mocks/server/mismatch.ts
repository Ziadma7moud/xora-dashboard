/**
 * Mock only — not in the API contract: "Report mismatch" notifies the reception desk and the
 * requesting doctor.
 */
import { notify } from './effects'
import { findImaging, findPatient, findVisit } from './views'

export async function reportMismatchInMock(imagingRequestId: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 600))
  const request = findImaging(imagingRequestId)
  const visit = findVisit(request.visitId)
  const message = {
    type: 'system' as const,
    title: 'Identity mismatch reported',
    body: `${findPatient(visit.patientId).fullName} · ${visit.visitCode}: the wristband does not match the imaging request.`,
  }
  notify({ role: 'receptionist' }, { ...message, link: `/visits/${visit.id}` })
  notify({ userId: request.requestedById }, { ...message, link: `/cases/${visit.id}` })
}
