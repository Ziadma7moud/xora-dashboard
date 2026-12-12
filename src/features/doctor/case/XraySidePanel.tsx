import { useState } from 'react'
import { useNavigate } from 'react-router'
import { AIResultCard, Button, InfoField } from '@/components/ui'
import { HAS_IMAGE_FILES } from '@/api'
import { formatTime } from '@/lib/dates'
import type { View } from '@/types/domain'
import type { XrayImage } from '@/types/models'
import { FieldGrid } from '../shared/CaseCard'
import { doctorPaths, viewNames } from '../shared/caseText'
import { useTakeCase } from '../shared/useTakeCase'
import { useCaseContext } from './caseContext'
import { RequestNewImageDialog } from './RequestNewImageDialog'
import type { XrayActions } from './useXrayActions'
import { aiState, COMPARISON_LABEL, type caseXray } from './xrayCase'

const FAILED = 'No AI result is available. Review the X-ray yourself, or retry the analysis.'

/**
 * Right column of X-ray & AI: the AI result, the image details, "Record diagnosis" and "Request new
 * image". After an AI failure the doctor retries the analysis or goes on without it.
 */
export function XraySidePanel({
  xray,
  view,
  image,
  overlay,
  actions,
  onShowResult,
}: {
  xray: NonNullable<ReturnType<typeof caseXray>>
  /** The view open in the viewer. */
  view: View
  image: XrayImage | null
  overlay: boolean
  actions: XrayActions
  onShowResult: () => void
}) {
  const { bundle, closed } = useCaseContext()
  const navigate = useNavigate()
  const take = useTakeCase()
  const [asking, setAsking] = useState(false)
  const { visit, analysis, diagnosis } = bundle
  const hasBox = !!analysis?.boxes.length
  const state = aiState(bundle)
  const comparison = diagnosis && !diagnosis.isDraft ? diagnosis.aiComparison : null
  const failed = analysis?.status === 'failed'
  const completed = analysis?.status === 'completed'
  const canAsk = !closed && !xray.request.retake && (completed || visit.aiUnavailable)

  const diagnose = () =>
    take.mutate(visit, { onSuccess: () => navigate(doctorPaths.case(visit.id, 'diagnosis')) })

  return (
    <div className="flex min-w-0 flex-col items-start gap-4 *:max-w-full">
      <AIResultCard
        className="w-full"
        state={state === 'doctor-review' && overlay ? 'completed' : state}
        percent={analysis?.suspicion ?? 0}
        sample={!HAS_IMAGE_FILES}
        hasBox={hasBox}
        doctorAssessment={comparison ? COMPARISON_LABEL[comparison] : undefined}
        onOpenViewer={hasBox ? onShowResult : undefined}
        message={state === 'failed' ? FAILED : undefined}
        // Figma 4302:45546 draws "Escalate" here: that stays with radiology (docs/figma-issues.md).
        actions={
          closed ? (
            false
          ) : visit.aiUnavailable ? (
            <div className="flex flex-wrap gap-2">
              {failed && (
                <Button loading={actions.retry.isPending} onClick={() => actions.retry.mutate()}>
                  Retry analysis
                </Button>
              )}
              <Button variant="neutral" loading={take.isPending} onClick={diagnose}>
                Continue without AI
              </Button>
            </div>
          ) : undefined
        }
      />
      <section className="flex w-full flex-col gap-3 rounded-xl border border-gray-100 bg-gray-25 p-5">
        <h2 className="text-16-semibold text-gray-800">Image details</h2>
        <FieldGrid>
          <InfoField
            label="Uploaded by"
            value={image ? `${image.uploadedBy} · ${formatTime(image.uploadedAt)}` : '—'}
          />
          <InfoField label="Required views" value={viewNames(xray.request)} />
        </FieldGrid>
      </section>
      {(canAsk || (completed && !closed)) && (
        <div className="flex flex-wrap gap-3">
          {completed && (
            <Button disabled={!xray.allReviewed} loading={take.isPending} onClick={diagnose}>
              Record diagnosis
            </Button>
          )}
          {canAsk && (
            <Button variant="neutral" onClick={() => setAsking(true)}>
              Request new image
            </Button>
          )}
        </div>
      )}
      {asking && (
        <RequestNewImageDialog
          views={xray.request.views}
          selected={view}
          action={actions.newImage}
          onClose={() => {
            actions.newImage.reset()
            setAsking(false)
          }}
        />
      )}
    </div>
  )
}
