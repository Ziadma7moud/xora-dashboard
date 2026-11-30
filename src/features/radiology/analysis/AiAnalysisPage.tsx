import { useNavigate, useParams } from 'react-router'
import { AccountStatusBadge, Alert, Button } from '@/components/ui'
import { ApiError, type AnalysisState, type ImagingRequestDetails } from '@/api'
import { formatTime } from '@/lib/dates'
import {
  RequestError,
  RequestHeaderCard,
  RequestSkeleton,
  RequestStepper,
} from '../request/RequestParts'
import { useImagingRequest } from '../request/useImagingRequest'
import { needsImages, radiologyPaths } from '../shared/requestText'
import { examLine } from '../upload/uploadText'
import { analysisTimeline, analysisView } from './analysisState'
import { AnalysisStatusCard } from './AnalysisStatusCard'
import { AnalysisTimeline } from './AnalysisTimeline'
import { UploadedImagesCard } from './UploadedImagesCard'
import { useAiAnalysis } from './useAiAnalysis'

/**
 * Radiology Technician › AI Analysis Status (`/radiology/requests/:requestId/ai`), step 3 of 3.
 * Figma: Processing 4035:12781 · Completed 4035:12962 · Failed (retry) 4035:13130 · Retry failed
 * 4035:13314 · Missing information 4225:37484 · Escalated to admin 4413:47501.
 * Demo keys: L loading · O offline · F next save fails.
 */
export function AiAnalysisPage() {
  const { requestId = '' } = useParams()
  const { query: request, loading } = useImagingRequest(requestId)
  const analysis = useAiAnalysis(requestId)

  // A failed poll keeps the last status on screen; only a first load can fail the page.
  const failed =
    (request.isError && !request.data) || (analysis.query.isError && !analysis.query.data)
  if (failed && !loading) {
    return (
      <RequestError
        onRetry={() => {
          void request.refetch()
          void analysis.query.refetch()
        }}
      />
    )
  }
  // Right after the last upload the cached request can still miss it: wait for the fresh one.
  const behind =
    !!analysis.query.data?.analysis &&
    !!request.data &&
    needsImages(request.data.status) &&
    request.isFetching
  if (loading || behind || !request.data || !analysis.query.data) return <RequestSkeleton />
  return (
    <AiAnalysis
      key={request.data.id}
      request={request.data}
      state={analysis.query.data}
      actions={analysis}
    />
  )
}

function AiAnalysis({
  request,
  state,
  actions,
}: {
  request: ImagingRequestDetails
  state: AnalysisState
  actions: ReturnType<typeof useAiAnalysis>
}) {
  const navigate = useNavigate()
  const view = analysisView(state)
  const missing = view === 'missing'
  const { saveError } = actions

  return (
    <div className="flex flex-col gap-4">
      <RequestHeaderCard
        request={request}
        meta={
          <>
            <p className="text-14-regular whitespace-nowrap text-gray-500">{examLine(request)}</p>
            {request.verifiedAt && (
              <AccountStatusBadge
                status="active"
                label={`Verified ${formatTime(request.verifiedAt)}`}
              />
            )}
          </>
        }
        actions={
          <Button
            variant="neutral"
            onClick={() => navigate(missing ? radiologyPaths.history : radiologyPaths.requests)}
          >
            {missing ? 'Back to history' : 'Back to requests'}
          </Button>
        }
      />
      <RequestStepper current={3} />

      {saveError && (
        <Alert type="error" title="Could not save" onDismiss={actions.dismissError}>
          {saveError instanceof ApiError && saveError.status === 501
            ? saveError.message
            : 'Check your connection and try again.'}
        </Alert>
      )}

      <div className="grid grid-cols-[minmax(0,640fr)_minmax(0,428fr)] items-start gap-4">
        <UploadedImagesCard request={request} />
        <div className="flex min-w-0 flex-col gap-4">
          <AnalysisStatusCard
            view={view}
            analysis={state.analysis}
            request={request}
            pending={actions.pending}
            onRetry={actions.retry}
            onEscalate={actions.escalate}
          />
          <AnalysisTimeline steps={analysisTimeline(request, state)} />
        </div>
      </div>
    </div>
  )
}
