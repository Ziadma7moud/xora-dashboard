/** Which Figma state the analysis is in, its card text and its timeline. */
import type { AnalysisState, ImagingRequestDetails } from '@/api'
import { formatTime } from '@/lib/dates'
import type { Analysis } from '@/types/models'
import { joinViews } from '../upload/uploadText'

export type AnalysisView =
  'processing' | 'completed' | 'failed' | 'retry-failed' | 'escalated' | 'missing'

export const isRunning = (analysis: Analysis | null | undefined) =>
  analysis?.status === 'pending' || analysis?.status === 'processing'

/**
 * No analysis record → Missing information. A first failure offers a retry; from the second
 * attempt on only the escalation is left.
 */
export function analysisView({ analysis, escalatedAt }: AnalysisState): AnalysisView {
  if (!analysis) return 'missing'
  if (isRunning(analysis)) return 'processing'
  if (analysis.status === 'completed') return 'completed'
  if (escalatedAt) return 'escalated'
  return (analysis.attempts ?? 1) >= 2 ? 'retry-failed' : 'failed'
}

/** The requested views that have an image, in the order the doctor asked for them. */
export const uploadedViews = (r: ImagingRequestDetails) =>
  r.views.filter((v) => r.uploadedViews?.includes(v))

/** Card text per state; "image" or "images" follows the number of views. */
export function cardMessage(view: AnalysisView, imageCount: number): string | undefined {
  const images = imageCount === 1 ? 'image' : 'images'
  const saved = `Your ${images} ${imageCount === 1 ? 'is' : 'are'} saved.`
  switch (view) {
    case 'processing':
      return `Analyzing the ${images}. This usually finishes within a short time.`
    case 'failed':
      return `The analysis could not be completed. ${saved} You can retry the analysis.`
    case 'escalated':
      return `This case was escalated to the system administrator. ${saved} You will be notified when the analysis can be run again.`
    case 'missing':
      return 'AI analysis can’t run because some required information is missing. Review the missing details with the requesting doctor, then return to imaging history.'
    default:
      return undefined
  }
}

export type StepState = 'done' | 'current' | 'failed' | 'pending'
export type TimelineStep = { label: string; state: StepState; time: string }

const time = (iso: string | null | undefined) => (iso ? formatTime(iso) : '—')

const done = (label: string, at: string | null | undefined): TimelineStep => ({
  label,
  state: 'done',
  time: time(at),
})
const failed = (label: string, at: string | null | undefined): TimelineStep => ({
  label,
  state: 'failed',
  time: time(at),
})
const pending = (label: string): TimelineStep => ({ label, state: 'pending', time: '—' })
const current = (label: string, at: string): TimelineStep => ({ label, state: 'current', time: at })

/** Failure times since the last upload, oldest first (visit timeline `ai_failed`). */
function failureTimes(r: ImagingRequestDetails): string[] {
  const since = r.uploadedAt ?? ''
  return r.timeline.filter((e) => e.event === 'ai_failed' && e.at >= since).map((e) => e.at)
}

/** "AP and Lateral uploaded" / "Lateral image uploaded" */
function uploadLabel(r: ImagingRequestDetails): string {
  const views = uploadedViews(r)
  return views.length === 1 ? `${views[0]} image uploaded` : `${joinViews(views)} uploaded`
}

export function analysisTimeline(
  request: ImagingRequestDetails,
  { analysis, escalatedAt }: AnalysisState,
): TimelineStep[] {
  const view = analysisView({ analysis, escalatedAt })
  const uploaded = uploadedViews(request).length
    ? [done(uploadLabel(request), request.uploadedAt)]
    : []

  if (view === 'missing') {
    return [...uploaded, pending('Waiting for missing information'), pending('AI analysis pending')]
  }

  const linked = [...uploaded, done(`Linked to ${request.visitCode}`, request.uploadedAt)]
  const startedAt = analysis?.startedAt
  const started = done('AI analysis started', startedAt)

  if (view === 'processing') {
    return [
      ...linked,
      current('AI analysis running', time(startedAt)),
      pending('Analysis result pending'),
      pending('Doctor will be notified'),
    ]
  }
  if (view === 'completed') {
    const at = analysis?.completedAt
    return [
      ...linked,
      started,
      done('Analysis completed', at),
      done(`${request.requestedBy} notified`, at),
    ]
  }

  const times = failureTimes(request)
  const firstAt = times[0] ?? analysis?.completedAt
  if (view === 'failed') {
    return [
      ...linked,
      started,
      failed('Analysis failed', firstAt),
      pending('Doctor will be notified'),
    ]
  }

  const retried = (analysis?.attempts ?? 1) >= 2
  // Escalated straight from the first failure: there is no "Retry failed" row.
  const failures = retried
    ? [
        failed('Analysis failed', firstAt),
        failed(
          'Retry failed',
          times.length > 1 ? times.at(-1) : (analysis?.completedAt ?? firstAt),
        ),
      ]
    : [started, failed('Analysis failed', firstAt)]

  if (view === 'retry-failed') {
    return [...linked, ...failures, current('Escalation needed', 'now')]
  }
  return [...linked, ...failures, current('Escalated to admin', escalationTime(escalatedAt))]
}

/** "now" for the first minute, then the clock time. */
function escalationTime(at: string | null): string {
  return !at || Date.now() - Date.parse(at) < 60_000 ? 'now' : formatTime(at)
}
