import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { AccountStatusBadge, Button, Modal } from '@/components/ui'
import type { ImagingRequestDetails } from '@/api'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { cn } from '@/lib/cn'
import { formatTime } from '@/lib/dates'
import type { View } from '@/types/domain'
import {
  RequestError,
  RequestHeaderCard,
  RequestSkeleton,
  RequestStepper,
} from '../request/RequestParts'
import { RetakeNotice } from '../request/RetakeNotice'
import { useImagingRequest } from '../request/useImagingRequest'
import { radiologyPaths } from '../shared/requestText'
import { useRequestImages } from '../shared/useRequestImages'
import { hasImage, type Slot } from './slots'
import { ImageDetailsCard, UploadChecklist } from './UploadSidePanel'
import { actionBarText, checklist, examLine, viewTitle } from './uploadText'
import { useImageDetails } from './useImageDetails'
import { useXrayUpload } from './useXrayUpload'
import { ViewSlot } from './ViewSlot'

/**
 * Radiology Technician › X-ray Upload (`/radiology/requests/:requestId/upload`), step 2 of 3.
 * One upload slot per view the doctor requested (Figma: Empty 4034:11677 … Single view (PA)
 * 4546:59657, see docs/figma-index.md). The last view saved starts the AI analysis.
 * Demo keys: L loading · O offline · F next upload fails · E required views ·
 * T file too large · D duplicate image.
 */
export function XrayUploadPage() {
  const { requestId = '' } = useParams()
  const { query, loading } = useImagingRequest(requestId)

  if (query.isError && !loading) return <RequestError onRetry={() => void query.refetch()} />
  if (loading || !query.data) return <RequestSkeleton />
  // Step 1 first: an unverified patient cannot have images uploaded.
  if (query.data.status === 'pending') {
    return <Navigate to={radiologyPaths.verify(query.data.id)} replace />
  }
  return <XrayUpload key={query.data.id} request={query.data} />
}

/** The discard dialog, and where to go once the replacement is discarded. */
type Discard = { view: View; then?: () => void }

function XrayUpload({ request }: { request: ImagingRequestDetails }) {
  const navigate = useNavigate()
  const images = useRequestImages(request)
  const details = useImageDetails(request, images.data)
  const u = useXrayUpload(request, { side: details.side, technicianNote: details.note.trim() })
  const [discard, setDiscard] = useState<Discard | null>(null)
  useDemoKeys({ E: u.requireAll, T: u.demoTooLarge, D: u.demoDuplicate })

  const allSaved = u.slots.every(hasImage)
  const message = actionBarText(u.slots, request)

  /** Leaving with a chosen replacement asks first (Figma 4319:47850). */
  const leave = (to: string) => {
    const pending = u.pendingReplacement
    if (pending) setDiscard({ view: pending.view, then: () => navigate(to) })
    else navigate(to)
  }
  const keep = (slot: Slot) => (slot.picked ? setDiscard({ view: slot.view }) : u.keep(slot.view))
  const confirmDiscard = () => {
    if (!discard) return
    u.keep(discard.view)
    setDiscard(null)
    discard.then?.()
  }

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
            disabled={u.busy && !allSaved}
            onClick={() => leave(radiologyPaths.verify(request.id))}
          >
            Back to verification
          </Button>
        }
      />
      <RequestStepper current={2} />
      <RetakeNotice request={request} />

      <div className="grid grid-cols-[minmax(0,640fr)_minmax(0,428fr)] items-start gap-4">
        <div className="flex min-w-0 flex-col gap-4">
          {u.slots.map((slot) => (
            <ViewSlot
              key={slot.view}
              slot={slot}
              saved={images.data?.find((image) => image.view === slot.view)}
              title={viewTitle(request, slot.view)}
              visitCode={request.visitCode}
              canReplace={allSaved && !u.busy}
              othersMissing={u.slots.some((s) => s.view !== slot.view && !hasImage(s))}
              onPick={(file) => u.pick(slot.view, file)}
              onUpload={() => u.upload(slot.view)}
              onCancel={() => u.cancel(slot.view)}
              onRemove={() => u.remove(slot.view)}
              onReplace={() => u.replace(slot.view)}
              onKeep={() => keep(slot)}
            />
          ))}
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <UploadChecklist items={checklist(u.slots, request.visitCode)} />
          <ImageDetailsCard details={details} allSaved={allSaved} />
        </div>
      </div>

      <section className="flex items-center justify-between gap-4 rounded-xl border border-gray-100 bg-gray-25 px-6 py-4">
        <p
          aria-live="polite"
          className={cn(
            'min-w-0 text-14-regular',
            message.error ? 'text-error-500' : 'text-gray-500',
          )}
        >
          {message.text}
        </p>
        <div className="flex shrink-0 gap-3">
          <Button variant="text" disabled={u.busy} onClick={() => leave(radiologyPaths.requests)}>
            Back to requests
          </Button>
          <Button disabled={!u.ready} onClick={() => leave(radiologyPaths.aiStatus(request.id))}>
            View analysis status
          </Button>
        </div>
      </section>

      <Modal
        open={!!discard}
        onClose={() => setDiscard(null)}
        scrim="light"
        tone="destructive"
        title={`Discard the ${discard?.view ?? ''} replacement?`}
        description={`The selected ${discard?.view ?? ''} file will be discarded. Your current ${discard?.view ?? ''} image stays uploaded.`}
        actions={
          <>
            <Button variant="neutral" onClick={() => setDiscard(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDiscard}>
              Discard file
            </Button>
          </>
        }
      />
    </div>
  )
}
