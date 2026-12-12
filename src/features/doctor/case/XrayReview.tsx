import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { HAS_IMAGE_FILES, imageSrc, markImageReviewed, queryKeys } from '@/api'
import { Alert, XrayViewer } from '@/components/ui'
import { useDemoKeys } from '@/demo/useDemoKeys'
import type { View } from '@/types/domain'
import { useCaseContext } from './caseContext'
import { useXrayActions } from './useXrayActions'
import { ViewTiles } from './ViewTiles'
import { XraySidePanel } from './XraySidePanel'
import { boxesOf, viewsSentence, type caseXray } from './xrayCase'

type Alerts = 'broken' | 'failed' | 'retake'

/**
 * X-ray viewer with the AI result (Figma 4042:18869; overlay on 4042:19074; Lateral 4042:19275;
 * missing image 4042:19677; radiology notified 4416:50348; new image requested 4416:51274;
 * broken 4042:19886; AI processing 4042:20095; AI failed 4042:20298).
 * A view counts as reviewed once its picture has opened. Demo key: E image cannot be opened.
 */
export function XrayReview({ xray }: { xray: NonNullable<ReturnType<typeof caseXray>> }) {
  const { bundle, closed } = useCaseContext()
  const queryClient = useQueryClient()
  const { request, views } = xray
  const { retake } = request
  const actions = useXrayActions(request.id)
  const [chosen, setChosen] = useState<View>()
  const [overlay, setOverlay] = useState(false)
  const [broken, setBroken] = useState<View | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [dismissed, setDismissed] = useState<Alerts | null>(null)

  const index = Math.max(
    0,
    views.findIndex((v) => v.view === chosen),
  )
  const { view, image } = views[index]!
  const src = imageSrc(image ?? undefined)
  const isBroken = broken === view

  const caseKey = queryKeys.doctor.case(bundle.visit.id)
  const { mutate: markReviewed } = useMutation({
    mutationFn: (imageId: string) => markImageReviewed(imageId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: caseKey }),
  })
  const analyzed = bundle.analysis?.status === 'completed' || bundle.visit.aiUnavailable
  const opened = () => {
    if (image && !image.reviewedByDoctor && analyzed && !closed) markReviewed(image.id)
  }
  // The mock has no picture that could report it opened.
  const samplePending =
    !HAS_IMAGE_FILES && !!image && !image.reviewedByDoctor && analyzed && !closed && !isBroken
  const imageId = image?.id
  useEffect(() => {
    if (samplePending && imageId) markReviewed(imageId)
  }, [samplePending, imageId, markReviewed])

  useDemoKeys({
    E: () => {
      setDismissed(null)
      setBroken((b) => (b ? null : view))
    },
  })

  const retry = () => {
    setBroken(null)
    setAttempt((n) => n + 1)
    void queryClient.invalidateQueries({ queryKey: caseKey })
  }
  const showResult = () => {
    const marked = views.find((v) => boxesOf(bundle, v.image).length > 0)
    if (marked) setChosen(marked.view)
    setOverlay(true)
  }

  const missing = views.filter((v) => !v.image).map((v) => v.view)

  let state: 'loaded' | 'missing' | 'error' = 'loaded'
  if (!image) state = 'missing'
  else if (isBroken || (HAS_IMAGE_FILES && !src)) state = 'error'

  return (
    <>
      {isBroken && dismissed !== 'broken' && (
        <Alert
          type="error"
          prominent
          title="The image could not be opened"
          actionLabel="Try again"
          onAction={retry}
          onDismiss={() => setDismissed('broken')}
        >
          The file may be damaged. Try again or ask radiology to upload it again.
        </Alert>
      )}
      {!isBroken && bundle.analysis?.status === 'failed' && dismissed !== 'failed' && (
        <Alert type="warning" title="AI analysis failed" onDismiss={() => setDismissed('failed')}>
          Review the {viewsSentence(request.views)} yourself. No AI result is available for this
          image.
        </Alert>
      )}
      {!isBroken && retake && !closed && dismissed !== 'retake' && (
        <Alert type="success" title="New image requested" onDismiss={() => setDismissed('retake')}>
          Radiology has been notified to retake the {viewsSentence(retake.views)}.
        </Alert>
      )}
      <div className="grid grid-cols-[minmax(0,672fr)_minmax(0,396fr)] items-start gap-4">
        <div className="flex min-w-0 flex-col gap-4">
          <section className="flex min-w-0 flex-col gap-3 rounded-xl border border-gray-100 bg-gray-25 p-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="truncate text-18-semibold text-gray-800">
                {request.exam} · {view} view
              </h2>
              <p className="shrink-0 text-12-regular text-gray-400">
                {index + 1} of {views.length} {views.length === 1 ? 'image' : 'images'}
              </p>
            </div>
            {/* The key resets the zoom for each view and opens the picture again on "Try again". */}
            <XrayViewer
              key={`${view}-${attempt}`}
              state={state}
              src={src}
              alt={`${view} X-ray of ${bundle.patient.fullName}`}
              boxes={boxesOf(bundle, image)}
              overlay={overlay}
              onOverlayChange={setOverlay}
              onLoad={opened}
              onBroken={() => setBroken(view)}
              onRetry={retry}
              lowQuality={retake?.views.includes(view)}
              onNotifyRadiology={closed ? undefined : () => actions.notify.mutate()}
              notifying={actions.notify.isPending}
              notified={
                request.remindedAt && !closed
                  ? `Radiology was notified to upload the missing ${viewsSentence(missing)}.`
                  : undefined
              }
            />
          </section>
          <ViewTiles
            views={views}
            selected={view}
            broken={broken}
            retake={retake?.views}
            onSelect={setChosen}
          />
        </div>
        <XraySidePanel
          xray={xray}
          view={view}
          image={image}
          overlay={overlay}
          actions={actions}
          onShowResult={showResult}
        />
      </div>
    </>
  )
}
