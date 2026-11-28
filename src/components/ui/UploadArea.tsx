import { CircleAlert, CircleCheck, TriangleAlert, Upload } from 'lucide-react'
import { useRef, useState, type DragEvent, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Button } from './Button'
import { StatusBadge } from './StatusBadge'
import { UploadFileInfo, type UploadFile } from './UploadFileInfo'

export type UploadState =
  | 'empty'
  | 'file-selected'
  | 'invalid-type'
  | 'too-large'
  | 'missing-file'
  | 'duplicate'
  | 'uploading'
  | 'success'
  | 'failed'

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

const box: Record<UploadState | 'dragging', string> = {
  empty: 'border-[1.5px] border-dashed border-gray-200 bg-gray-25',
  dragging: 'border-2 border-primary-500 bg-primary-50',
  'file-selected': 'border-[1.5px] border-green-400 bg-gray-25',
  'invalid-type': 'border-[1.5px] border-error-400 bg-error-25',
  'too-large': 'border-[1.5px] border-error-400 bg-error-25',
  'missing-file': 'border-[1.5px] border-dashed border-error-400 bg-error-25',
  duplicate: 'border-[1.5px] border-warning-400 bg-warning-25',
  uploading: 'border-[1.5px] border-primary-300 bg-gray-25',
  success: 'border-[1.5px] border-green-400 bg-green-25',
  failed: 'border-[1.5px] border-error-400 bg-error-25',
}

type Message = { circle: string; icon: ReactNode; titleColor: string; title: string; text: string }

function message(state: UploadState | 'dragging', file?: UploadFile): Message | null {
  const upload = <Upload className="size-6" aria-hidden />
  const alert = <CircleAlert className="size-6" aria-hidden />
  switch (state) {
    case 'empty':
      return {
        circle: 'bg-primary-50 text-primary-600',
        icon: upload,
        titleColor: 'text-gray-800',
        title: 'Drag and drop the X-ray here',
        text: 'or choose a file from this computer.',
      }
    case 'dragging':
      return {
        circle: 'bg-primary-100 text-primary-700',
        icon: upload,
        titleColor: 'text-primary-800',
        title: 'Drop the file to upload',
        text: 'Release to select this X-ray.',
      }
    case 'invalid-type':
      return {
        circle: 'bg-error-50 text-error-500',
        icon: alert,
        titleColor: 'text-error-700',
        title: 'This file type is not supported',
        text: 'Choose a JPG or PNG image of the X-ray.',
      }
    case 'too-large':
      return {
        circle: 'bg-error-50 text-error-500',
        icon: alert,
        titleColor: 'text-error-700',
        title: 'This file is too large',
        text: `The file is ${file?.size ?? ''}, which is larger than the allowed file size. Compress it or choose another file.`,
      }
    case 'missing-file':
      return {
        circle: 'bg-error-50 text-error-500',
        icon: upload,
        titleColor: 'text-error-700',
        title: 'Select an X-ray image to continue',
        text: 'An image is required before you can upload.',
      }
    case 'duplicate':
      return {
        circle: 'bg-warning-100 text-warning-800',
        icon: <TriangleAlert className="size-6" aria-hidden />,
        titleColor: 'text-warning-800',
        title: 'This image may already be uploaded',
        text: 'An identical image exists for this visit. Upload it again only if it is a new X-ray.',
      }
    case 'success':
      return {
        circle: 'bg-green-50 text-green-600',
        icon: <CircleCheck className="size-6" aria-hidden />,
        titleColor: 'text-green-800',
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
  accept = 'image/jpeg,image/png',
  className,
}: UploadAreaProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const canDrop = state !== 'uploading' && state !== 'success'
  const visual = dragging ? 'dragging' : state
  const msg = message(visual, file)
  const browse = () => inputRef.current?.click()

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped && canDrop) onFileSelect?.(dropped)
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        if (canDrop) setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl p-8 text-center',
        box[visual],
        className,
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const picked = e.target.files?.[0]
          if (picked) onFileSelect?.(picked)
          e.target.value = ''
        }}
      />
      {msg && (
        <>
          <div className={cn('flex size-12 items-center justify-center rounded-full', msg.circle)}>
            {msg.icon}
          </div>
          <p className={cn('text-16-semibold', msg.titleColor)}>{msg.title}</p>
          <p className="text-14-regular text-gray-500">{msg.text}</p>
        </>
      )}
      {!dragging && (
        <>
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
          {state === 'empty' && (
            <p className="text-12-regular text-gray-500">JPG or PNG images only</p>
          )}
          {(state === 'file-selected' || state === 'uploading' || state === 'failed') && file && (
            <UploadFileInfo file={file} progress={state === 'uploading' ? progress : undefined} />
          )}
          {state === 'file-selected' && (
            <>
              <p className="flex items-center gap-1.5 text-12-regular text-green-600">
                <CircleCheck className="size-3.5" aria-hidden />
                Valid file. Check the preview, then upload.
              </p>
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
              <p role="alert" className="flex items-center gap-1.5 text-12-semibold text-error-700">
                <CircleAlert className="size-3.5 text-error-500" aria-hidden />
                Upload interrupted. Your file is still selected — nothing was saved.
              </p>
              <div className="flex gap-2">
                <Button onClick={onRetry}>Retry upload</Button>
                <Button variant="text" onClick={onRemove}>
                  Remove file
                </Button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
