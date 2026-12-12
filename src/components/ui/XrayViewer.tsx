import {
  CircleAlert,
  Eye,
  Image,
  LoaderCircle,
  Maximize,
  TriangleAlert,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Button } from './Button'

/** AI bounding box in percent of the image (0–100). */
export type BoundingBox = { x: number; y: number; width: number; height: number; label?: string }

type XrayViewerProps = {
  state?: 'loaded' | 'loading' | 'missing' | 'error'
  src?: string
  alt?: string
  boxes?: BoundingBox[]
  /** Shows the "Image quality may be insufficient" warning. */
  lowQuality?: boolean
  overlayDefault?: boolean
  /** Shows "AI overlay: Off" as plain text, for roles that cannot view AI findings. */
  overlayLocked?: boolean
  /** Controlled overlay: the toggle then shows on every view, also one without a box. */
  overlay?: boolean
  onOverlayChange?: (on: boolean) => void
  /** The picture opened, or could not be opened. */
  onLoad?: () => void
  onBroken?: () => void
  onNotifyRadiology?: () => void
  /** "Notify radiology" is being sent. */
  notifying?: boolean
  /** Radiology was already notified: the text under "No X-ray image yet" (Figma 4416:50348). */
  notified?: string
  onRetry?: () => void
  className?: string
}

const ZOOM_STEPS = [50, 75, 100, 125, 150, 200, 300]

function ToolButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  onClick?: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="cursor-pointer text-gray-25 disabled:cursor-not-allowed disabled:text-gray-400 [&>svg]:size-5"
    >
      {children}
    </button>
  )
}

/** Bounding box drawn over the X-ray for the AI-suspected area (Figma "Bounding Box Overlay"). */
export function BoundingBoxOverlay({ box }: { box: BoundingBox }) {
  return (
    <div
      className="absolute border-2 border-warning-300"
      style={{
        left: `${box.x}%`,
        top: `${box.y}%`,
        width: `${box.width}%`,
        height: `${box.height}%`,
      }}
    >
      {/* Above the box, so the box itself sits exactly on the marked area. */}
      <span className="absolute -top-0.5 -left-0.5 -translate-y-[calc(100%+4px)] rounded bg-warning-100 px-1.5 py-0.5 text-12-semibold whitespace-nowrap text-warning-800">
        {box.label ?? 'AI: suspected area'}
      </span>
    </div>
  )
}

/** Doctor / technician image viewer with zoom, fit and AI overlay toggle (Figma "X-ray Viewer"). */
export function XrayViewer({
  state = 'loaded',
  src,
  alt = 'X-ray image',
  boxes = [],
  lowQuality,
  overlayDefault = false,
  overlayLocked,
  overlay: controlledOverlay,
  onOverlayChange,
  onLoad,
  onBroken,
  onNotifyRadiology,
  notifying,
  notified,
  onRetry,
  className,
}: XrayViewerProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [zoomIndex, setZoomIndex] = useState(2)
  const [ownOverlay, setOwnOverlay] = useState(overlayDefault)
  const overlay = controlledOverlay ?? ownOverlay
  const [brokenSrc, setBrokenSrc] = useState<string>()
  // A link that does not open (expired, or the file is gone) shows the error state.
  const shownState = state === 'loaded' && src && src === brokenSrc ? 'error' : state
  const loaded = shownState === 'loaded'
  const zoom = ZOOM_STEPS[zoomIndex]!

  return (
    <div
      ref={rootRef}
      className={cn('flex flex-col overflow-hidden rounded-xl bg-gray-800', className)}
    >
      <div className="flex h-12 shrink-0 items-center gap-3 bg-gray-700 px-4">
        <ToolButton
          label="Zoom out"
          disabled={!loaded || zoomIndex === 0}
          onClick={() => setZoomIndex((i) => i - 1)}
        >
          <ZoomOut />
        </ToolButton>
        <p
          className={cn(
            'w-10 text-center text-14-medium',
            loaded ? 'text-gray-25' : 'text-gray-400',
          )}
        >
          {zoom}%
        </p>
        <ToolButton
          label="Zoom in"
          disabled={!loaded || zoomIndex === ZOOM_STEPS.length - 1}
          onClick={() => setZoomIndex((i) => i + 1)}
        >
          <ZoomIn />
        </ToolButton>
        <ToolButton
          label="Full screen"
          disabled={!loaded}
          onClick={() => rootRef.current?.requestFullscreen?.()}
        >
          <Maximize />
        </ToolButton>
        <span className="flex-1" />
        {overlayLocked && (
          <p className="flex items-center gap-3 text-12-medium text-gray-25">
            AI overlay: Off
            <Eye className="size-5" aria-hidden />
          </p>
        )}
        {!overlayLocked && loaded && (onOverlayChange || boxes.length > 0) && (
          <button
            type="button"
            aria-pressed={overlay}
            onClick={() => (onOverlayChange ?? setOwnOverlay)(!overlay)}
            className="flex cursor-pointer items-center gap-3 text-12-medium text-gray-25"
          >
            AI overlay: {overlay ? 'On' : 'Off'}
            <Eye className="size-5" aria-hidden />
          </button>
        )}
      </div>

      <div className="relative flex h-[420px] flex-col items-center justify-center gap-2 overflow-auto bg-gray-800 p-6 text-center">
        {loaded && (
          <div className="relative shrink-0" style={{ transform: `scale(${zoom / 100})` }}>
            {src ? (
              <img
                src={src}
                alt={alt}
                onLoad={onLoad}
                onError={() => {
                  setBrokenSrc(src)
                  onBroken?.()
                }}
                className="block max-h-[320px] max-w-[400px] rounded"
              />
            ) : (
              <div className="flex h-[320px] w-[400px] items-center justify-center rounded bg-gray-600 text-12-medium text-gray-100">
                X-ray image area — sample placeholder
              </div>
            )}
            {overlay && boxes.map((box, i) => <BoundingBoxOverlay key={i} box={box} />)}
          </div>
        )}
        {loaded && lowQuality && (
          <div className="absolute top-4 left-4 flex items-center gap-2 rounded-lg border border-warning-400 bg-warning-100 px-3 py-2 text-12-semibold text-warning-800">
            <TriangleAlert className="size-4" aria-hidden />
            Image quality may be insufficient. Consider requesting a new image.
          </div>
        )}
        {shownState === 'loading' && (
          <div role="status" className="flex flex-col items-center gap-2">
            <LoaderCircle className="size-8 animate-spin text-gray-100" aria-hidden />
            <p className="text-14-medium text-gray-100">Loading image…</p>
          </div>
        )}
        {shownState === 'missing' && (
          <>
            <Image className="size-8 text-gray-200" aria-hidden />
            <p className="text-16-semibold text-gray-25">No X-ray image yet</p>
            <p className="text-14-regular text-gray-100">
              {notified ?? 'The radiology team has not uploaded an image for this visit.'}
            </p>
            {notified ? (
              <Button variant="neutral" disabled>
                Radiology notified
              </Button>
            ) : (
              onNotifyRadiology && (
                <Button variant="neutral" loading={notifying} onClick={onNotifyRadiology}>
                  Notify radiology
                </Button>
              )
            )}
          </>
        )}
        {shownState === 'error' && (
          <>
            <CircleAlert className="size-8 text-error-200" aria-hidden />
            <p className="text-16-semibold text-gray-25">This image cannot be opened</p>
            <p className="text-14-regular text-gray-100">
              The file may be damaged. You can try again or ask radiology to upload it again.
            </p>
            {onRetry && (
              <Button
                variant="neutral"
                onClick={() => {
                  setBrokenSrc(undefined)
                  onRetry()
                }}
              >
                Try again
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
