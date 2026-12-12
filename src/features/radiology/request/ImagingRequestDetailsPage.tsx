import { useNavigate, useParams } from 'react-router'
import { AIResultCard, Button, InfoField, type AIResultState } from '@/components/ui'
import type { ImagingRequestDetails } from '@/api'
import { birthDate, shortDate } from '@/features/reception/visits/shared/visitText'
import { GENDER_LABEL } from '@/lib/patientRecord'
import type { ImagingStatus } from '@/types/domain'
import { radiologyPaths, sideOf, viewsOnly } from '../shared/requestText'
import {
  FieldRow,
  RequestCard,
  RequestError,
  RequestHeaderCard,
  RequestSkeleton,
  RequestStepper,
} from './RequestParts'
import { RetakeNotice } from './RetakeNotice'
import { useImagingRequest } from './useImagingRequest'

/** AI analysis card per request stage. */
const AI_STATE: Record<ImagingStatus, AIResultState> = {
  pending: 'waiting',
  verified: 'waiting',
  uploaded: 'processing',
  analyzed: 'completed',
  failed: 'failed',
}

/**
 * Radiology Technician › Imaging Request Details (`/radiology/requests/:requestId`, Figma 4033:11088).
 * Demo keys: L loading · O offline.
 */
export function ImagingRequestDetailsPage() {
  const { requestId = '' } = useParams()
  const navigate = useNavigate()
  const { query, loading } = useImagingRequest(requestId)

  if (query.isError && !loading) return <RequestError onRetry={() => void query.refetch()} />
  if (loading || !query.data) return <RequestSkeleton />
  const request = query.data

  return (
    <div className="flex flex-col gap-4">
      <RequestHeaderCard
        request={request}
        actions={
          <>
            <Button variant="neutral" onClick={() => navigate(radiologyPaths.requests)}>
              Back to requests
            </Button>
            <Button onClick={() => navigate(radiologyPaths.verify(request.id))}>
              Verify patient
            </Button>
          </>
        }
      />
      <RequestStepper />
      <RetakeNotice request={request} />
      <div className="grid grid-cols-[minmax(0,640fr)_minmax(0,428fr)] items-start gap-4">
        <RequestDetailsCard request={request} />
        <div className="flex min-w-0 flex-col gap-4">
          <RequestCard title="Patient (limited access)">
            <div className="flex flex-col gap-5">
              <FieldRow>
                <InfoField label="Patient ID" value={request.patient.patientCode} />
                <InfoField label="Date of birth" value={birthDate(request.patient.dateOfBirth)} />
              </FieldRow>
              <FieldRow>
                <InfoField label="Gender" value={GENDER_LABEL[request.patient.gender]} />
                <InfoField label="Arrival" value={shortDate(request.arrivalTime)} />
              </FieldRow>
            </div>
            <p className="text-12-regular text-gray-400">
              Medical history and diagnoses are visible to doctors only.
            </p>
          </RequestCard>
          <AIResultCard state={AI_STATE[request.status]} className="w-full" />
        </div>
      </div>
    </div>
  )
}

function RequestDetailsCard({ request }: { request: ImagingRequestDetails }) {
  return (
    <RequestCard title="Request details">
      <div className="flex flex-col gap-5">
        <FieldRow>
          <InfoField label="Exam" value={request.exam} />
          <InfoField label="Views" value={viewsOnly(request)} />
        </FieldRow>
        <FieldRow>
          <InfoField label="Side" value={sideOf(request) ?? '—'} />
          <InfoField label="Injury location" value={request.bodyPart} />
        </FieldRow>
        <FieldRow>
          <InfoField label="Requested by" value={request.requestedBy} />
          <InfoField label="Requested at" value={shortDate(request.requestedAt)} />
        </FieldRow>
        {/* Figma's "X-ray request ID" is not in the API contract (docs/figma-issues.md). */}
        <FieldRow>
          <InfoField label="Emergency visit ID" value={request.visitCode} />
          <div />
        </FieldRow>
      </div>
      <Note label="Notes for radiology" text={request.clinicalNote} />
      <Note label="Positioning instructions" text={request.positioningNote} />
    </RequestCard>
  )
}

function Note({ label, text }: { label: string; text?: string }) {
  return (
    <div className="flex max-w-[560px] flex-col gap-1">
      <p className="text-12-regular text-gray-400">{label}</p>
      <p className="text-14-regular text-gray-700">{text ?? '—'}</p>
    </div>
  )
}
