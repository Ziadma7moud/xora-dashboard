import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Alert, Button, Modal } from '@/components/ui'
import { ApiError, isNetworkError, type ImagingRequestDetails } from '@/api'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { formatTime } from '@/lib/dates'
import { radiologyPaths } from '../shared/requestText'
import { RequestError, RequestHeaderCard, RequestSkeleton, RequestStepper } from './RequestParts'
import { useImagingRequest } from './useImagingRequest'
import { usePatientVerification } from './usePatientVerification'
import { RecordOnFileCard, VerificationCard } from './VerificationCard'

/**
 * Radiology Technician › Patient Verification (`/radiology/requests/:requestId/verify`).
 * Figma: Default 4033:11267 · Verified 4033:11421 · Mismatch 4033:11594 ·
 * Report mismatch (confirm) 4033:11758 · Mismatch reported 4413:47645.
 * Demo keys: L loading · O offline · F next save fails · E wristband of another patient.
 */
export function PatientVerificationPage() {
  const { requestId = '' } = useParams()
  const { query, loading } = useImagingRequest(requestId)

  if (query.isError && !loading) return <RequestError onRetry={() => void query.refetch()} />
  if (loading || !query.data) return <RequestSkeleton />
  // Keyed by request so the form starts fresh for another one.
  return <Verification key={query.data.id} request={query.data} />
}

function Verification({ request }: { request: ImagingRequestDetails }) {
  const navigate = useNavigate()
  const v = usePatientVerification(request)
  const [dismissed, setDismissed] = useState<string | null>(null)
  useDemoKeys({ E: () => v.editable && v.simulateMismatch() })

  // "The reception desk and Dr. Karim Adel" — the requesting doctor when the request has one.
  const notified = `The reception desk and ${request.requestedBy}`
  // 409 shows the mismatch state; 501 ("not part of the API yet") is only said in the dialog.
  const failure = [v.confirm.error, v.confirmOpen ? null : v.report.error].find(
    (e) => e && !(e instanceof ApiError && (e.status === 409 || e.status === 501)),
  )

  return (
    <div className="flex flex-col gap-4">
      <RequestHeaderCard
        request={request}
        actions={
          <Button variant="neutral" onClick={() => navigate(radiologyPaths.request(request.id))}>
            Back
          </Button>
        }
      />
      <RequestStepper />

      {failure && (
        <Alert
          type="error"
          title="Could not save"
          onDismiss={() => {
            v.confirm.reset()
            v.report.reset()
          }}
        >
          {/* The connection text only for offline / 5xx; other refusals say why. */}
          {isNetworkError(failure) ? 'Check your connection and try again.' : failure.message}
        </Alert>
      )}
      <PhaseAlert
        phase={v.phase}
        notified={notified}
        dismissed={dismissed === v.phase}
        onDismiss={() => setDismissed(v.phase)}
      />

      <div className="grid grid-cols-[minmax(0,640fr)_minmax(0,428fr)] items-start gap-4">
        <VerificationCard request={request} verification={v} />
        <RecordOnFileCard request={request} />
      </div>

      <section className="flex items-center justify-between gap-4 rounded-xl border border-gray-100 bg-gray-25 px-6 py-4">
        <p className="text-14-regular text-gray-500">
          {v.phase === 'verified' && request.verifiedAt
            ? `Verified at ${formatTime(request.verifiedAt)}`
            : 'Step 1 of 3'}
        </p>
        <div className="flex gap-3">
          {v.phase === 'mismatch' || v.phase === 'reported' ? (
            <>
              <Button variant="neutral" onClick={v.rescan}>
                Re-scan wristband
              </Button>
              <Button
                variant="destructive"
                disabled={v.phase === 'reported'}
                onClick={v.openReport}
              >
                Report mismatch
              </Button>
            </>
          ) : (
            <>
              <Button variant="text" onClick={v.openReport}>
                Report mismatch
              </Button>
              {v.phase === 'verified' ? (
                <Button onClick={() => navigate(radiologyPaths.upload(request.id))}>
                  Continue to upload
                </Button>
              ) : (
                <Button
                  disabled={!v.canConfirm}
                  loading={v.confirm.isPending}
                  onClick={() => v.confirm.mutate()}
                >
                  Confirm identity
                </Button>
              )}
            </>
          )}
        </div>
      </section>

      <Modal
        open={v.confirmOpen}
        onClose={v.closeReport}
        scrim="light"
        tone="destructive"
        title="Report identity mismatch?"
        description={
          v.report.error instanceof ApiError && v.report.error.status === 501
            ? v.report.error.message
            : v.report.isError
              ? 'Could not save. Check your connection and try again.'
              : `This request will be paused. ${notified} will be notified to resolve the patient record.`
        }
        actions={
          <>
            <Button variant="neutral" onClick={v.closeReport}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              loading={v.report.isPending}
              onClick={() => v.report.mutate()}
            >
              Report mismatch
            </Button>
          </>
        }
      />
    </div>
  )
}

/** Banner under the stepper for the mismatch, verified and reported states. */
function PhaseAlert({
  phase,
  notified,
  dismissed,
  onDismiss,
}: {
  phase: ReturnType<typeof usePatientVerification>['phase']
  notified: string
  dismissed: boolean
  onDismiss: () => void
}) {
  if (dismissed || phase === 'idle') return null
  if (phase === 'mismatch') {
    return (
      <Alert type="error" title="Patient does not match this request" onDismiss={onDismiss}>
        Stop here and report the mismatch. Do not take or upload an image for this request.
      </Alert>
    )
  }
  if (phase === 'verified') {
    return (
      <Alert type="success" title="Patient verified" onDismiss={onDismiss}>
        Identity matches the request. You can upload the X-ray now.
      </Alert>
    )
  }
  return (
    <Alert type="success" title="Mismatch reported" onDismiss={onDismiss}>
      This request is paused. {notified} have been notified to resolve the patient record.
    </Alert>
  )
}
