import { useRef } from 'react'
import {
  Button,
  StatusBadge,
  UploadDropZone,
  UploadFileInfo,
  UploadMessage,
  type UploadState,
} from '@/components/ui'
import { imageSrc } from '@/api'
import { hasImage, isUploading, savedFile, type SlotPhase } from './slots'
import { SlotFooter, type SlotBodyProps, type ViewSlotHandlers } from './SlotFooter'
import { chipOf } from './uploadText'

/** Upload Area look per phase. Uploaded views keep the green border on the page fill. */
const BOX: Record<SlotPhase, UploadState> = {
  empty: 'empty',
  missing: 'missing-file',
  selected: 'file-selected',
  uploading: 'uploading',
  failed: 'failed',
  'invalid-type': 'invalid-type',
  'too-large': 'too-large',
  duplicate: 'duplicate',
  uploaded: 'file-selected',
  'replace-choose': 'file-selected',
  'replace-selected': 'file-selected',
  'replace-uploading': 'uploading',
  'replace-failed': 'failed',
  'replace-rejected': 'failed',
  'replace-duplicate': 'failed',
}

type ViewSlotProps = ViewSlotHandlers &
  Omit<SlotBodyProps, 'browse' | 'on'> & {
    title: string
  }

/** One requested view: header with its status chip and the Upload Area for its phase. */
export function ViewSlot({
  slot,
  saved,
  title,
  visitCode,
  canReplace,
  othersMissing,
  ...on
}: ViewSlotProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const browse = () => inputRef.current?.click()
  const chip = chipOf(slot)
  const canDrop = !isUploading(slot) && slot.phase !== 'uploaded'

  return (
    <section className="flex flex-col gap-2" aria-label={title}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-18-semibold text-gray-800">{title}</h2>
        <StatusBadge status={chip.status} label={chip.label} />
      </div>
      <UploadDropZone
        state={BOX[slot.phase]}
        canDrop={canDrop}
        onFileSelect={on.onPick}
        inputRef={inputRef}
      >
        <SlotBody
          slot={slot}
          saved={saved}
          visitCode={visitCode}
          canReplace={canReplace}
          othersMissing={othersMissing}
          browse={browse}
          on={on}
        />
      </UploadDropZone>
    </section>
  )
}

/** Message-only phases here; phases with a file card end with `SlotFooter`. */
function SlotBody(props: SlotBodyProps) {
  const { slot, saved, browse } = props
  const v = slot.view
  const rejected = slot.rejected
  // A chosen replacement shows the new file; replacement errors show the image still saved.
  const showsPicked =
    !hasImage(slot) || slot.phase === 'replace-selected' || slot.phase === 'replace-uploading'
  const shown = showsPicked
    ? slot.picked?.info
    : slot.current && savedFile(slot.current.info, saved, imageSrc(saved))

  switch (slot.phase) {
    case 'empty':
      return (
        <>
          <UploadMessage
            kind="upload"
            title={`Drag and drop the ${v} view here`}
            text={`or choose the ${v} file from this computer.`}
          />
          <Button variant="neutral" onClick={browse}>
            Browse {v} file
          </Button>
          <p className="text-12-regular text-gray-500">JPG or PNG · up to 20 MB</p>
        </>
      )
    case 'missing':
      return (
        <>
          <UploadMessage
            kind="missing"
            title={`${v} view is required`}
            text={`Upload the ${v} view before AI analysis can start.`}
          />
          <Button variant="neutral" onClick={browse}>
            Browse {v} file
          </Button>
        </>
      )
    case 'invalid-type':
      return (
        <>
          <UploadMessage
            kind="error"
            title="This file type is not supported"
            text={`${rejected?.name} is not a JPG or PNG image. Replace the ${v} file with a JPG or PNG image up to 20 MB.`}
          />
          <Button variant="neutral" onClick={browse}>
            Replace file
          </Button>
        </>
      )
    case 'too-large':
      return (
        <>
          <UploadMessage
            kind="error"
            title={`The ${v} file is too large`}
            text={`${rejected?.name} is ${rejected?.size}. The maximum file size is 20 MB. Compress it or choose another file.`}
          />
          <Button variant="neutral" onClick={browse}>
            Replace file
          </Button>
        </>
      )
    case 'duplicate':
      return (
        <>
          <UploadMessage
            kind="duplicate"
            title={`This image is a duplicate of the ${slot.duplicateOf} view`}
            text={`${rejected?.name} is identical to the ${slot.duplicateOf} image already uploaded for this visit. Choose a different ${v} file.`}
          />
          <Button variant="neutral" onClick={browse}>
            Choose another file
          </Button>
        </>
      )
  }

  return (
    <>
      {shown && (
        <UploadFileInfo file={shown} progress={isUploading(slot) ? slot.progress : undefined} />
      )}
      <SlotFooter {...props} />
    </>
  )
}
