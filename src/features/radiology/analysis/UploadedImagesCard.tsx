import { useState } from 'react'
import { XrayViewer } from '@/components/ui'
import { HAS_IMAGE_FILES, imageSrc, type ImagingRequestDetails } from '@/api'
import { cn } from '@/lib/cn'
import type { View } from '@/types/domain'
import { useRequestImages } from '../shared/useRequestImages'
import { formatSize } from '../upload/slots'
import { rememberedImages } from '../upload/uploadMemory'
import { uploadedViews } from './analysisState'

/**
 * "Uploaded images": the file of each view and the viewer. With more than one view, the file
 * lines switch the image in the viewer.
 */
export function UploadedImagesCard({ request }: { request: ImagingRequestDetails }) {
  const images = useRequestImages(request)
  const memory = rememberedImages(request.id)
  const views = uploadedViews(request)
  const [chosen, setChosen] = useState<View>()
  const selected = chosen && views.includes(chosen) ? chosen : views[0]
  const src = imageSrc(images.data?.find((i) => i.view === selected))

  const state = !selected
    ? 'missing'
    : !HAS_IMAGE_FILES || src
      ? 'loaded'
      : images.isFetching
        ? 'loading'
        : 'error'

  /** "AP: wrist_ap.jpg · 2.4 MB" */
  const line = (view: View) => {
    const image = images.data?.find((i) => i.view === view) ?? memory[view]
    return `${view}: ${image ? `${image.fileName} · ${formatSize(image.sizeBytes)}` : 'Uploaded'}`
  }

  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-xl border border-gray-100 bg-gray-25 p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="shrink-0 text-18-semibold text-gray-800">Uploaded images</h2>
        <ul className="min-w-0 text-right text-12-regular text-gray-400">
          {views.map((view) => (
            <li key={view} className="truncate">
              {views.length === 1 ? (
                line(view)
              ) : (
                <button
                  type="button"
                  aria-pressed={view === selected}
                  onClick={() => setChosen(view)}
                  className={cn(
                    'max-w-full cursor-pointer truncate align-bottom hover:text-primary-600',
                    view === selected && 'text-12-semibold text-primary-600',
                  )}
                >
                  {line(view)}
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
      {/* The key resets the zoom for each view. */}
      <XrayViewer
        key={selected}
        overlayLocked
        state={state}
        src={src}
        alt={`${selected} X-ray of ${request.patient.fullName}`}
        onRetry={() => void images.refetch()}
      />
    </section>
  )
}
