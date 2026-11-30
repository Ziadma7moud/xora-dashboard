import { useRef } from 'react'
import { Button } from './Button'
import { StatusBadge } from './StatusBadge'
import { UploadFileInfo, type UploadFile } from './UploadFileInfo'
import {
  UploadDropZone,
  UploadMessage,
  UploadNote,
  type UploadMessageKind,
  type UploadState,
} from './UploadParts'

export type { UploadState } from './UploadParts'

type UploadAreaProps = {
  state: UploadState
  file?: UploadFile
  /** 0–100 while uploading. */
  progress?: number
  /** Called when a file is dropped or browsed. Validation happens in the caller. */
  onFileSelect?: (file: File) => void
  onUpload?: () => void
  onRemove?: () => void
  onCancel?: () => void
  onRetry?: () => void
  onUploadAnyway?: () => void
  onViewStatus?: () => void
  accept?: string
  className?: string
}

type Message = { kind: UploadMessageKind; title: string; text: string }

function message(state: UploadState, file?: UploadFile): Message | null {
  switch (state) {
    case 'empty':
      return {
        kind: 'upload',
        title: 'Drag and drop the X-ray here',
        text: 'or choose a file from this computer.',
      }
    case 'invalid-type':
      return {
        kind: 'error',
        title: 'This file type is not supported',
        text: 'Choose a JPG or PNG image of the X-ray.',
      }
    case 'too-large':
      return {
        kind: 'error',
        title: 'This file is too large',
        text: `The file is ${file?.size ?? ''}, which is larger than the allowed file size. Compress it or choose another file.`,
      }
    case 'missing-file':
      return {
        kind: 'missing',
        title: 'Select an X-ray image to continue',
        text: 'An image is required before you can upload.',
      }
    case 'duplicate':
      return {
        kind: 'duplicate',
        title: 'This image may already be uploaded',
        text: 'An identical image exists for this visit. Upload it again only if it is a new X-ray.',
      }
    case 'success':
      return {
        kind: 'success',
        title: 'X-ray uploaded',
        text: 'Saved to the correct patient record. AI analysis has started automatically.',
      }
    default:
      return null
  }
}

/** Drag-and-drop X-ray upload with validation, progress, success and retry (Figma "Upload Area"). */
export function UploadArea({
  state,
  file,
  progress = 0,
  onFileSelect,
  onUpload,
  onRemove,
  onCancel,
  onRetry,
  onUploadAnyway,
  onViewStatus,
  accept,
  className,
}: UploadAreaProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const msg = message(state, file)
  const browse = () => inputRef.current?.click()

  return (
    <UploadDropZone
      state={state}
      canDrop={state !== 'uploading' && state !== 'success'}
      onFileSelect={onFileSelect}
      inputRef={inputRef}
      accept={accept}
      className={className}
    >
      {msg && <UploadMessage {...msg} />}
      {(state === 'empty' || state === 'missing-file') && (
        <Button variant="neutral" onClick={browse}>
          Browse files
        </Button>
      )}
      {(state === 'invalid-type' || state === 'too-large') && (
        <Button variant="neutral" onClick={browse}>
          Choose another file
        </Button>
      )}
      {state === 'empty' && <p className="text-12-regular text-gray-500">JPG or PNG images only</p>}
      {(state === 'file-selected' || state === 'uploading' || state === 'failed') && file && (
        <UploadFileInfo file={file} progress={state === 'uploading' ? progress : undefined} />
      )}
      {state === 'file-selected' && (
        <>
          <UploadNote tone="valid">Valid file. Check the preview, then upload.</UploadNote>
          <div className="flex gap-2">
            <Button onClick={onUpload}>Upload X-ray</Button>
            <Button variant="neutral" onClick={browse}>
              Replace file
            </Button>
            <Button variant="text" onClick={onRemove}>
              Remove
            </Button>
          </div>
        </>
      )}
      {state === 'duplicate' && (
        <div className="flex gap-2">
          <Button variant="neutral" onClick={browse}>
            Choose another file
          </Button>
          <Button onClick={onUploadAnyway}>Upload anyway</Button>
        </div>
      )}
      {state === 'uploading' && (
        <>
          <p className="text-14-medium text-primary-700">Uploading… {progress}%</p>
          <Button variant="neutral" onClick={onCancel}>
            Cancel upload
          </Button>
        </>
      )}
      {state === 'success' && (
        <>
          <StatusBadge status="ai-processing" />
          <Button onClick={onViewStatus}>View analysis status</Button>
        </>
      )}
      {state === 'failed' && (
        <>
          <UploadNote tone="error">
            Upload interrupted. Your file is still selected — nothing was saved.
          </UploadNote>
          <div className="flex gap-2">
            <Button onClick={onRetry}>Retry upload</Button>
            <Button variant="text" onClick={onRemove}>
              Remove file
            </Button>
          </div>
        </>
      )}
    </UploadDropZone>
  )
}
