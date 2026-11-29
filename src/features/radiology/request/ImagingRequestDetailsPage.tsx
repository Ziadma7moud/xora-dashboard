import { useNavigate, useParams } from 'react-router'
import { AIResultCard, Button, InfoField, type AIResultState } from '@/components/ui'
import type { ImagingRequestDetails } from '@/api'
import { birthDate, shortDate } from '@/features/reception/visits/shared/visitText'
import type { CaseStatus } from '@/types/domain'
import { examName, radiologyPaths, sideOf, viewsOnly } from '../shared/requestText'
import {
  FieldRow,
  RequestCard,
  RequestError,
  RequestHeaderCard,
  RequestSkeleton,
  RequestStepper,
} from './RequestParts'
import { useImagingRequest } from './useImagingRequest'

/** AI analysis card while the request is still in Radiology. */
const AI_STATE: Partial<Record<CaseStatus, AIResultState>> = {
  'missing-information': 'missing',
  'ai-processing': 'processing',
  'ai-failed': 'failed',
}

/**
 * Radiology Technician › Imaging Request Details (`/radiology/requests/:visitId`, Figma 4033:11088).
 * Demo keys: L loading · O offline.
 */
export function ImagingRequestDetailsPage() {
  const { visitId = '' } = useParams()
  const navigate = useNavigate()
  const { query, loading } = useImagingRequest(visitId)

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
      <div className="grid grid-cols-[minmax(0,640fr)_minmax(0,428fr)] items-start gap-4">
        <RequestDetailsCard request={request} />
        <div className="flex min-w-0 flex-col gap-4">
          <RequestCard title="Patient (limited access)">
            <div className="flex flex-col gap-5">
              <FieldRow>
                <InfoField label="Patient ID" value={request.patient.id} />
                <InfoField label="Date of birth" value={birthDate(request.patient.dateOfBirth)} />
              </FieldRow>
              <FieldRow>
                <InfoField label="Gender" value={request.patient.sex} />
                <InfoField label="Arrival" value={shortDate(request.arrivedAt)} />
              </FieldRow>
            </div>
            <p className="text-12-regular text-gray-400">
              Medical history and diagnoses are visible to doctors only.
            </p>
          </RequestCard>
          <AIResultCard state={AI_STATE[request.status] ?? 'waiting'} className="w-full" />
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
          <InfoField label="Exam" value={examName(request)} />
          <InfoField label="Views" value={viewsOnly(request.views)} />
        </FieldRow>
        <FieldRow>
          <InfoField label="Side" value={sideOf(request.views) ?? '—'} />
          <InfoField label="Body part" value={request.bodyPart ?? '—'} />
        </FieldRow>
        <FieldRow>
          <InfoField label="Requested by" value={request.requestedBy ?? '—'} />
          <InfoField label="Requested at" value={shortDate(request.arrivedAt)} />
        </FieldRow>
      </div>
      <Note label="Clinical note from doctor" text={request.clinicalNote} />
      <Note label="Positioning instructions" text={request.positioning} />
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
