import type { ImagingRequestDetails } from '@/api'
import { Alert } from '@/components/ui'
import { joinViews } from '../upload/uploadText'

/**
 * Why a request came back: the doctor needs some views again. Not drawn in Figma
 * (docs/figma-issues.md).
 */
export function RetakeNotice({ request }: { request: ImagingRequestDetails }) {
  const { retake } = request
  if (!retake) return null
  return (
    <Alert type="warning" title="New image requested">
      {retake.requestedBy} asked for a new {joinViews(retake.views)} image. Reason: {retake.reason}
    </Alert>
  )
}
