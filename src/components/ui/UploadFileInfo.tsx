import { Image } from 'lucide-react'

export type UploadFile = {
  name: string
  /** Human size, e.g. "2.4 MB". */
  size: string
  /** Short type, e.g. "JPG". */
  type: string
  /** Object URL for the thumbnail; falls back to the gray sample tile. */
  previewUrl?: string
  /** Replaces the "2.4 MB · JPG" line when size and type are not known. */
  meta?: string
}

/** File card inside the Upload Area: preview, name, size · type, optional progress bar. */
export function UploadFileInfo({ file, progress }: { file: UploadFile; progress?: number }) {
  const uploading = progress !== undefined
  return (
    <div className="flex w-full items-center gap-3 rounded-lg border border-gray-50 bg-gray-25 p-3 text-left">
      {file.previewUrl ? (
        <img src={file.previewUrl} alt="" className="size-14 shrink-0 rounded-md object-cover" />
      ) : (
        <div className="flex size-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-md bg-gray-600 text-gray-100">
          <Image className="size-5" aria-hidden />
          <span className="text-10-medium">Sample</span>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-14-medium text-gray-800">{file.name}</p>
        <p className="text-12-regular text-gray-500">
          {file.meta ?? `${file.size} · ${file.type}`}
          {uploading && ` · ${progress}% uploaded`}
        </p>
        {uploading && (
          <div
            role="progressbar"
            aria-valuenow={progress}
            className="h-1.5 w-full overflow-hidden rounded bg-gray-50"
          >
            <div className="h-1.5 rounded-[3px] bg-primary-500" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>
    </div>
  )
}
