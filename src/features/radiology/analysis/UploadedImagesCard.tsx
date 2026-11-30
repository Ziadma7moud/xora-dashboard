import { XrayViewer } from '@/components/ui'
import type { ImagingRequestDetails } from '@/api'
import { formatSize } from '../upload/slots'
import { rememberedImages } from '../upload/uploadMemory'
import { uploadedViews } from './analysisState'

/**
 * "Uploaded images": the file of each view and the viewer. The radiographer cannot read images back
 * (docs/figma-issues.md), so names and sizes are the ones this browser uploaded.
 */
export function UploadedImagesCard({ request }: { request: ImagingRequestDetails }) {
  const memory = rememberedImages(request.id)
  const views = uploadedViews(request)
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-xl border border-gray-100 bg-gray-25 p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="shrink-0 text-18-semibold text-gray-800">Uploaded images</h2>
        <ul className="min-w-0 text-right text-12-regular text-gray-400">
          {views.map((view) => {
            const image = memory[view]
            return (
              <li key={view} className="truncate">
                {view}: {image ? `${image.fileName} · ${formatSize(image.sizeBytes)}` : 'Uploaded'}
              </li>
            )
          })}
        </ul>
      </div>
      <XrayViewer overlayLocked state={views.length ? 'loaded' : 'missing'} />
    </section>
  )
}
