import { CircleAlert, CircleCheck, TriangleAlert, Upload } from 'lucide-react'
import { useState, type DragEvent, type ReactNode, type RefObject } from 'react'
import { cn } from '@/lib/cn'

/** Visual states of the Figma "Upload Area". */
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

export type UploadMessageKind =
  'upload' | 'dragging' | 'error' | 'missing' | 'duplicate' | 'success'

const kinds: Record<UploadMessageKind, { circle: string; icon: ReactNode; title: string }> = {
  upload: {
    circle: 'bg-primary-50 text-primary-600',
    icon: <Upload className="size-6" aria-hidden />,
    title: 'text-gray-800',
  },
  dragging: {
    circle: 'bg-primary-100 text-primary-700',
    icon: <Upload className="size-6" aria-hidden />,
    title: 'text-primary-800',
  },
  error: {
    circle: 'bg-error-50 text-error-500',
    icon: <CircleAlert className="size-6" aria-hidden />,
    title: 'text-error-700',
  },
  missing: {
    circle: 'bg-error-50 text-error-500',
    icon: <Upload className="size-6" aria-hidden />,
    title: 'text-error-700',
  },
  duplicate: {
    circle: 'bg-warning-100 text-warning-800',
    icon: <TriangleAlert className="size-6" aria-hidden />,
    title: 'text-warning-800',
  },
  success: {
    circle: 'bg-green-50 text-green-600',
    icon: <CircleCheck className="size-6" aria-hidden />,
    title: 'text-green-800',
  },
}

/** Icon circle, 16/semibold title and 14/regular text in the middle of an Upload Area. */
export function UploadMessage({
  kind,
  title,
  text,
}: {
  kind: UploadMessageKind
  title: string
  text: string
}) {
  const k = kinds[kind]
  return (
    <>
      <div className={cn('flex size-12 items-center justify-center rounded-full', k.circle)}>
        {k.icon}
      </div>
      <p className={cn('text-16-semibold', k.title)}>{title}</p>
      <p className="text-14-regular text-gray-500">{text}</p>
    </>
  )
}

/** 12px line under the file card: "Valid file…", "Upload interrupted…", or a plain hint. */
export function UploadNote({
  tone,
  children,
}: {
  tone: 'valid' | 'error' | 'hint'
  children: ReactNode
}) {
  if (tone === 'hint') return <p className="text-12-regular text-gray-500">{children}</p>
  if (tone === 'valid') {
    return (
      <p className="flex items-center gap-1.5 text-12-regular text-green-600">
        <CircleCheck className="size-3.5 shrink-0" aria-hidden />
        {children}
      </p>
    )
  }
  return (
    <p role="alert" className="flex items-center gap-1.5 text-12-semibold text-error-700">
      <CircleAlert className="size-3.5 shrink-0 text-error-500" aria-hidden />
      {children}
    </p>
  )
}

type UploadDropZoneProps = {
  state: UploadState
  /** Dropping or browsing a file is allowed in this state. */
  canDrop: boolean
  onFileSelect?: (file: File) => void
  /** The hidden file input; call `inputRef.current?.click()` to browse. */
  inputRef: RefObject<HTMLInputElement | null>
  accept?: string
  className?: string
  children: ReactNode
}

/** The Upload Area box: border and fill per state, drag and drop, and the hidden file input. */
export function UploadDropZone({
  state,
  canDrop,
  onFileSelect,
  inputRef,
  accept = 'image/jpeg,image/png',
  className,
  children,
}: UploadDropZoneProps) {
  const [dragging, setDragging] = useState(false)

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
        box[dragging ? 'dragging' : state],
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
      {dragging ? (
        <UploadMessage
          kind="dragging"
          title="Drop the file to upload"
          text="Release to select this X-ray."
        />
      ) : (
        children
      )}
    </div>
  )
}
