import { useNavigate } from 'react-router'
import { AIResultCard, Button, InfoField } from '@/components/ui'
import { HAS_IMAGE_FILES } from '@/api'
import { formatTime } from '@/lib/dates'
import type { XrayImage } from '@/types/models'
import { FieldGrid } from '../shared/CaseCard'
import { doctorPaths, viewNames } from '../shared/caseText'
import { useTakeCase } from '../shared/useTakeCase'
import { useCaseContext } from './caseContext'
import { aiState, COMPARISON_LABEL, type caseXray } from './xrayCase'

/** Right column of X-ray & AI: the AI result, the image details and "Record diagnosis". */
export function XraySidePanel({
  xray,
  image,
  overlay,
  onShowResult,
}: {
  xray: NonNullable<ReturnType<typeof caseXray>>
  image: XrayImage | null
  overlay: boolean
  onShowResult: () => void
}) {
  const { bundle, closed } = useCaseContext()
  const navigate = useNavigate()
  const take = useTakeCase()
  const { visit, analysis, diagnosis } = bundle
  const hasBox = !!analysis?.boxes.length
  const state = aiState(bundle)
  const comparison = diagnosis && !diagnosis.isDraft ? diagnosis.aiComparison : null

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
        message={
          state === 'failed'
            ? 'No AI result is available. Review the X-ray yourself, or retry the analysis.'
            : undefined
        }
        // Only radiology and the admin may retry or escalate an analysis (contract), so the
        // buttons stay disabled as in Figma 4302:45546.
        actions={
          state === 'failed' && (
            <div className="flex gap-2">
              <Button disabled>Retry analysis</Button>
              <Button variant="neutral" disabled>
                Escalate
              </Button>
            </div>
          )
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
      {analysis?.status === 'completed' && !closed && (
        <Button
          disabled={!xray.allReviewed}
          loading={take.isPending}
          onClick={() =>
            take.mutate(visit, {
              onSuccess: () => navigate(doctorPaths.case(visit.id, 'diagnosis')),
            })
          }
        >
          Record diagnosis
        </Button>
      )}
    </div>
  )
}
