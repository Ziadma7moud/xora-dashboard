import { useState } from 'react'
import { useNavigate } from 'react-router'
import { AIResultCard, Button, StatusBadge, type AIResultState } from '@/components/ui'
import type { ImagingRequestDetails } from '@/api'
import { useNow } from '@/hooks/useNow'
import { formatTime } from '@/lib/dates'
import type { Analysis } from '@/types/models'
import { radiologyPaths } from '../shared/requestText'
import { cardMessage, uploadedViews, type AnalysisView } from './analysisState'

const CARD_STATE: Record<Exclude<AnalysisView, 'completed'>, AIResultState> = {
  processing: 'processing',
  failed: 'failed',
  'retry-failed': 'escalation',
  escalated: 'escalated',
  missing: 'missing',
}

/**
 * The AI gives no progress, so the bar starts where Figma draws it and creeps towards 90% while
 * the analysis runs.
 */
function useWorkingProgress() {
  const [since] = useState(() => Date.now())
  const now = useNow(500)
  return Math.min(90, 36 + Math.floor(Math.max(0, now - since) / 1000) * 6)
}

type Props = {
  view: AnalysisView
  analysis: Analysis | null
  request: ImagingRequestDetails
  pending?: 'retry' | 'escalate'
  onRetry: () => void
  onEscalate: () => void
}

/** Right column, top: the AI status of the request. Technicians never see the findings. */
export function AnalysisStatusCard(props: Props) {
  const { view, request } = props
  if (view === 'completed') return <CompletedCard {...props} />
  if (view === 'processing') return <ProcessingCard imageCount={uploadedViews(request).length} />
  return <StateCard {...props} state={view} />
}

function ProcessingCard({ imageCount }: { imageCount: number }) {
  const progress = useWorkingProgress()
  return (
    <AIResultCard
      state="processing"
      progress={progress}
      message={cardMessage('processing', imageCount)}
    />
  )
}

function StateCard({
  state,
  request,
  pending,
  onRetry,
  onEscalate,
}: Props & { state: Exclude<AnalysisView, 'completed' | 'processing'> }) {
  const navigate = useNavigate()
  return (
    <AIResultCard
      state={CARD_STATE[state]}
      message={cardMessage(state, uploadedViews(request).length)}
      pending={pending}
      onRetry={onRetry}
      onEscalate={onEscalate}
      actions={
        state === 'missing' ? (
          <Button onClick={() => navigate(radiologyPaths.history)}>Back to imaging history</Button>
        ) : undefined
      }
    />
  )
}

/** Figma 4035:12962: no findings here, only that the doctor has them. */
function CompletedCard({ analysis, request }: Props) {
  const navigate = useNavigate()
  const at = analysis?.completedAt ? ` at ${formatTime(analysis.completedAt)}` : ''
  return (
    <section className="flex flex-col items-start gap-4 rounded-xl border border-gray-100 bg-gray-25 p-6">
      <h2 className="text-18-semibold text-gray-800">AI analysis</h2>
      <StatusBadge status="ai-completed" />
      <p className="max-w-[360px] text-14-regular text-gray-700">
        Analysis finished{at}. Results were sent to {request.requestedBy} for clinical review.
      </p>
      <div className="rounded-lg bg-primary-25 p-3">
        <p className="max-w-[330px] text-12-regular text-primary-600">
          Only doctors can view and act on AI findings. Technicians cannot change AI results.
        </p>
      </div>
      <Button variant="neutral" onClick={() => navigate(radiologyPaths.requests)}>
        Back to imaging requests
      </Button>
    </section>
  )
}
