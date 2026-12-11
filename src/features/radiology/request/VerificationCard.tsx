import { Checkbox, InfoField, TextInput } from '@/components/ui'
import type { ImagingRequestDetails } from '@/api'
import { birthDate } from '@/features/reception/visits/shared/visitText'
import { cn } from '@/lib/cn'
import { bodySide, examWithSide } from '../shared/requestText'
import { FieldRow, RequestCard } from './RequestParts'
import type { usePatientVerification } from './usePatientVerification'

type Verification = ReturnType<typeof usePatientVerification>

/** "Confirm patient identity": wristband field and the four-item checklist. */
export function VerificationCard({
  request,
  verification: v,
}: {
  request: ImagingRequestDetails
  verification: Verification
}) {
  // A server mismatch (409) can follow a correct wristband: then the field itself is not wrong.
  // A request opened while on hold has nothing scanned.
  const wrong =
    (v.phase === 'mismatch' || v.phase === 'reported') && !!v.scanned.trim() && !v.matches
  const items = [
    { label: 'Full name matches the wristband', value: request.patient.fullName },
    { label: 'Date of birth matches', value: birthDate(request.patient.dateOfBirth) },
    { label: 'Visit ID matches the request', value: request.visitCode },
    { label: 'Body part and side confirmed', value: bodySide(request) },
  ]

  return (
    <RequestCard title="Confirm patient identity">
      <p className="max-w-[560px] text-14-regular text-gray-600">
        Ask the patient to state their full name and date of birth, then check the wristband against
        this request.
      </p>
      <TextInput
        label="Wristband / patient ID"
        value={v.scanned}
        onChange={(e) => v.setScanned(e.target.value)}
        onBlur={v.checkScan}
        onKeyDown={(e) => e.key === 'Enter' && v.checkScan()}
        // Locked after verify / report, but drawn like the Figma field (no read-only gray fill).
        aria-readonly={!v.editable || undefined}
        autoComplete="off"
        helper={v.phase === 'idle' ? 'Scan the wristband or type the ID.' : undefined}
        error={
          wrong
            ? `${v.scanned.trim()} belongs to a different patient. Expected ${v.expected}.`
            : undefined
        }
        valid={v.phase === 'verified' ? 'Matches the request.' : undefined}
      />
      <ul className="flex flex-col gap-2">
        {items.map((item, i) => (
          <li
            key={item.label}
            className={cn(
              'flex items-center justify-between gap-4 rounded-lg border px-4 py-3',
              v.checks[i] ? 'border-green-200 bg-green-25' : 'border-gray-50',
            )}
          >
            <Checkbox
              label={item.label}
              checked={v.checks[i]}
              onChange={() => v.toggleCheck(i)}
              aria-readonly={!v.editable || undefined}
              className={cn(!v.editable && 'cursor-default')}
            />
            <span className="text-14-medium whitespace-nowrap text-gray-700">{item.value}</span>
          </li>
        ))}
      </ul>
    </RequestCard>
  )
}

/** "Record on file": the identity details the technician compares against. */
export function RecordOnFileCard({ request }: { request: ImagingRequestDetails }) {
  return (
    <RequestCard title="Record on file">
      <div className="flex flex-col gap-5">
        <FieldRow>
          <InfoField label="Full name" value={request.patient.fullName} />
          <InfoField label="Date of birth" value={birthDate(request.patient.dateOfBirth)} />
        </FieldRow>
        <FieldRow>
          <InfoField label="Patient ID" value={request.patient.patientCode} />
          <InfoField label="Visit ID" value={request.visitCode} />
        </FieldRow>
        <InfoField label="Exam" value={examWithSide(request)} />
      </div>
      <p className="max-w-[360px] text-12-regular text-gray-400">
        Only identity details are shown. Contact the reception desk if any detail is wrong.
      </p>
    </RequestCard>
  )
}
