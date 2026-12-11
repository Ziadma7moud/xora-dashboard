import type { ReactNode } from 'react'
import { Button, UploadNote } from '@/components/ui'
import type { XrayImage } from '@/types/models'
import type { Slot } from './slots'

export type ViewSlotHandlers = {
  onPick: (file: File) => void
  onUpload: () => void
  onCancel: () => void
  onRemove: () => void
  onReplace: () => void
  /** "Keep current image": the page asks first when a replacement file is selected. */
  onKeep: () => void
}

export type SlotBodyProps = {
  slot: Slot
  /** The image the server holds for this view. */
  saved?: XrayImage
  visitCode: string
  /** Replace file is locked until every view is uploaded and nothing else is uploading. */
  canReplace: boolean
  /** Another view still has no image: explains why Replace file is locked. */
  othersMissing: boolean
  browse: () => void
  on: ViewSlotHandlers
}

function Actions({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap justify-center gap-2">{children}</div>
}

/** File note and buttons under the file card. */
export function SlotFooter({
  slot,
  visitCode,
  canReplace,
  othersMissing,
  browse,
  on,
}: SlotBodyProps) {
  const v = slot.view
  const linked = `Uploaded and linked to ${visitCode}.`
  const keep = (
    <Button variant="text" onClick={on.onKeep}>
      Keep current image
    </Button>
  )
  switch (slot.phase) {
    case 'selected':
      return (
        <>
          <UploadNote tone="valid">Valid file. Check the preview, then upload.</UploadNote>
          <Actions>
            <Button onClick={on.onUpload}>Upload {v}</Button>
            <Button variant="neutral" onClick={browse}>
              Replace file
            </Button>
            <Button variant="text" onClick={on.onRemove}>
              Remove
            </Button>
          </Actions>
        </>
      )
    case 'uploading':
    case 'replace-uploading':
      return (
        <>
          <p className="text-14-medium text-primary-700" aria-live="polite">
            {slot.phase === 'uploading'
              ? `Uploading ${v} view...`
              : `Uploading ${v} replacement... Your current ${v} image is kept.`}
          </p>
          <Button variant="neutral" onClick={on.onCancel}>
            Cancel upload
          </Button>
        </>
      )
    case 'failed':
      return (
        <>
          <UploadNote tone="error">
            {v} upload failed. Your file is still selected. Retry {v} upload.
          </UploadNote>
          <Actions>
            <Button onClick={on.onUpload}>Retry {v} upload</Button>
            <Button variant="text" onClick={on.onRemove}>
              Remove file
            </Button>
          </Actions>
        </>
      )
    case 'uploaded':
      return (
        <>
          <UploadNote tone="valid">{linked}</UploadNote>
          <Button variant="neutral" disabled={!canReplace} onClick={on.onReplace}>
            Replace file
          </Button>
          {othersMissing && (
            <UploadNote tone="hint">
              Finish uploading the other view before replacing this image.
            </UploadNote>
          )}
        </>
      )
    case 'replace-choose':
      return (
        <>
          <UploadNote tone="valid">
            {linked} Choose a JPG or PNG file up to 20 MB to replace it.
          </UploadNote>
          <Actions>
            <Button onClick={browse}>Browse {v} file</Button>
            {keep}
          </Actions>
        </>
      )
    case 'replace-selected':
      return (
        <>
          <UploadNote tone="valid">
            Valid file. Your current {v} image stays until you upload this one.
          </UploadNote>
          <Actions>
            <Button onClick={on.onUpload}>Upload {v}</Button>
            <Button variant="neutral" onClick={browse}>
              Choose another file
            </Button>
            {keep}
          </Actions>
        </>
      )
    case 'replace-failed':
      return (
        <>
          <UploadNote tone="error">
            {v} replacement upload failed. Your current {v} image is still uploaded.
          </UploadNote>
          <Actions>
            <Button onClick={on.onUpload}>Retry {v} upload</Button>
            {keep}
          </Actions>
        </>
      )
    default:
      // replace-rejected / replace-duplicate
      return (
        <>
          <UploadNote tone="error">
            {slot.phase === 'replace-duplicate'
              ? `${slot.rejected?.name} is identical to the ${slot.duplicateOf} image.`
              : `${slot.rejected?.name} was not accepted (JPG or PNG, up to 20 MB).`}{' '}
            Your current {v} image is still uploaded.
          </UploadNote>
          <Actions>
            <Button onClick={browse}>Choose another file</Button>
            {keep}
          </Actions>
        </>
      )
  }
}
