import type { PatientRecord } from '@/api'
import { daysAgo, formatDate, formatDayTime, formatDayTimeInline } from '@/lib/dates'
import { formatPhone, GENDER_LABEL } from '@/lib/patientRecord'
import type { Patient } from '@/types/models'
import { DetailCard, Detail, DetailRow } from './DetailCard'

/** "Today, 09:48" for today, otherwise "02 Oct 2026" (Figma Registered on). */
const registeredLabel = (iso: string) => (daysAgo(iso) === 0 ? formatDayTime(iso) : formatDate(iso))

/** Personal information tab (Figma 2524:22735). */
export function PersonalTab({ patient, record }: { patient: Patient; record: PatientRecord }) {
  const contact = patient.emergencyContact
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <DetailCard title="Identification and personal details">
          <DetailRow>
            <Detail label="National ID" value={patient.nationalId ?? '—'} />
            <Detail label="Patient file" value={patient.patientCode} />
          </DetailRow>
          <DetailRow>
            <Detail label="Full name" value={patient.fullName} />
            <Detail label="Date of birth" value={formatDate(`${patient.dateOfBirth}T00:00:00`)} />
            <Detail label="Gender" value={GENDER_LABEL[patient.gender]} />
          </DetailRow>
        </DetailCard>
        <DetailCard title="Contact information">
          <DetailRow>
            <Detail label="Phone number" value={formatPhone(patient.phone) || 'Not provided'} />
            <Detail label="Registered on" value={registeredLabel(patient.createdAt)} />
          </DetailRow>
          <DetailRow>
            <Detail label="Emergency contact" value={contact?.name || 'Not provided'} />
            <Detail label="Emergency phone" value={formatPhone(contact?.phone) || 'Not provided'} />
          </DetailRow>
          {patient.address && (
            <DetailRow>
              <Detail label="Address" value={patient.address} />
            </DetailRow>
          )}
        </DetailCard>
      </div>

      <DetailCard title="Record activity" className="gap-2.5">
        <p className="text-14-regular text-gray-700">
          Registered {formatDayTimeInline(patient.createdAt)}.
        </p>
        {record.visits.length === 0 && (
          <p className="text-14-regular text-gray-500">
            No emergency visits yet. Use “Create ER visit” to start one for this patient.
          </p>
        )}
      </DetailCard>
    </div>
  )
}
