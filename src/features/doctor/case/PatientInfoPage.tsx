import { InfoField } from '@/components/ui'
import { formatDate } from '@/lib/dates'
import {
  formatPhone,
  GENDER_LABEL,
  hasAllergy,
  NOT_RECORDED,
  PREGNANCY_LABEL,
} from '@/lib/patientRecord'
import { CaseCard, FieldGrid } from '../shared/CaseCard'
import { useCaseContext } from './caseContext'

/**
 * Case Details › Patient information (Figma 4041:18510). The doctor fills in the optional fields on
 * Medical history.
 */
export function PatientInfoPage() {
  const { patient } = useCaseContext().bundle
  const contact = patient.emergencyContact
  return (
    <div className="grid grid-cols-[minmax(0,540fr)_minmax(0,528fr)] items-start gap-4">
      <CaseCard title="Identification">
        <FieldGrid>
          <InfoField label="Full name" value={patient.fullName} />
          <InfoField label="Patient ID" value={patient.patientCode} />
          <InfoField label="National ID" value={patient.nationalId || NOT_RECORDED} />
          <InfoField
            label="Date of birth"
            value={`${formatDate(patient.dateOfBirth)} (${patient.age} y)`}
          />
          <InfoField label="Gender" value={GENDER_LABEL[patient.gender]} />
          <InfoField label="Blood type" value={patient.bloodType || NOT_RECORDED} />
        </FieldGrid>
      </CaseCard>
      <div className="flex min-w-0 flex-col gap-4">
        <CaseCard title="Clinical alerts">
          {hasAllergy(patient.allergies) ? (
            <p className="flex items-center gap-2 rounded-lg border border-error-100 bg-error-25 px-3 py-2">
              <span className="text-12-semibold text-error-500">Allergy</span>
              <span className="text-14-medium text-error-600">{patient.allergies}</span>
            </p>
          ) : (
            <InfoField label="Allergy" value={patient.allergies || NOT_RECORDED} />
          )}
          <div className="flex flex-col gap-5">
            <InfoField
              label="Current medications"
              value={patient.currentMedications || NOT_RECORDED}
            />
            {patient.gender === 'female' && (
              <InfoField
                label="Pregnancy status"
                value={
                  patient.pregnancyStatus ? PREGNANCY_LABEL[patient.pregnancyStatus] : NOT_RECORDED
                }
              />
            )}
          </div>
        </CaseCard>
        <CaseCard title="Contact">
          <FieldGrid>
            <InfoField label="Phone" value={formatPhone(patient.phone) || NOT_RECORDED} />
            <InfoField label="Emergency contact" value={contact?.name || NOT_RECORDED} />
            <InfoField
              label="Emergency phone"
              value={formatPhone(contact?.phone) || NOT_RECORDED}
            />
            <InfoField label="Address" value={patient.address || NOT_RECORDED} />
          </FieldGrid>
        </CaseCard>
      </div>
    </div>
  )
}
