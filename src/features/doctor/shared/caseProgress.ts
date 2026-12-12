import { formatTime } from '@/lib/dates'
import { eventAt } from '@/lib/visit'
import type { CaseBundle, NextStepKey, Visit } from '@/types/models'
import type { CaseStep } from './StepList'
import { isClosed } from './caseText'

/** An X-ray is ordered and its AI result is not there yet: the server accepts no clinical writes. */
export const isWaitingForXray = (visit: Pick<Visit, 'status'>) =>
  visit.status === 'waiting_xray' || visit.status === 'ai_processing'

/** An X-ray can be ordered during the first exam only, before there is an AI result. */
export const canOrderXray = (visit: Pick<Visit, 'status' | 'priority'>) =>
  !visit.priority && ['registered', 'called', 'in_review'].includes(visit.status)

const stepAt = ({ nextSteps }: CaseBundle, key: NextStepKey) =>
  nextSteps.find((s) => s.key === key && s.done)?.at ?? null

/** Diagnosis and report are saved (not drafts): "Complete case" can be pressed. */
export const canComplete = (bundle: CaseBundle) =>
  ['called', 'in_review'].includes(bundle.visit.status) &&
  !!stepAt(bundle, 'diagnosis') &&
  !!stepAt(bundle, 'report')

/** When the first exam ended: the X-ray order, or the diagnosis of a case without one. */
function firstExamAt(bundle: CaseBundle): string | null {
  const { visit, imagingRequests } = bundle
  const ended = imagingRequests[0]?.requestedAt ?? stepAt(bundle, 'diagnosis')
  if (!ended) return null
  const started = visit.timeline.find((e) => e.event === 'review_started')?.at
  return started && started < ended ? started : ended
}

type Step = {
  label: string
  at: string | null
  pending?: string
  skip?: boolean
  /** Shown instead of "—" while the step is not done. */
  note?: string
}

/** "Your next steps": the done ones with their time, then the one to do now. */
export function nextSteps(bundle: CaseBundle): CaseStep[] {
  const { visit, analysis, imagingRequests } = bundle
  // An older upload does not count while a new image is on its way.
  const uploaded = visit.status === 'waiting_xray' ? null : eventAt(visit, 'xray_uploaded')
  const analyzed = analysis?.status === 'completed' ? analysis.completedAt : null
  const noXray = imagingRequests.length === 0
  const reviewed = stepAt(bundle, 'review_xray')

  const writing: Step[] = [
    {
      label: visit.aiUnavailable ? 'Review X-ray' : 'Review X-ray and AI result',
      // The server does not keep when the images were reviewed, so the check has no time.
      at: reviewed && '',
      pending: 'Next',
      skip: noXray,
    },
    { label: 'Record diagnosis', at: stepAt(bundle, 'diagnosis'), pending: 'Next' },
    { label: 'Complete medical report', at: stepAt(bundle, 'report'), pending: 'Next' },
    { label: 'Prescription (if needed)', at: stepAt(bundle, 'prescription'), skip: true },
    { label: 'Complete case', at: visit.completedAt, pending: 'Next' },
  ]
  const steps: Step[] = analyzed
    ? [
        { label: 'X-ray uploaded', at: uploaded },
        { label: 'AI analysis completed', at: analyzed },
        ...writing,
      ]
    : [
        { label: 'Initial examination', at: firstExamAt(bundle), pending: 'In progress' },
        {
          label: 'Request X-ray (optional)',
          at: imagingRequests[0]?.requestedAt ?? null,
          skip: true,
        },
        { label: 'X-ray uploaded', at: uploaded, pending: 'Waiting for radiology', skip: noXray },
        {
          label: 'AI analysis',
          at: null,
          pending: 'In progress',
          // The AI failed: the doctor goes on without it.
          note: visit.aiUnavailable ? 'Unavailable' : undefined,
          skip: noXray || visit.aiUnavailable,
        },
        ...writing,
      ]

  const current = isClosed(visit.status) ? -1 : steps.findIndex((s) => s.at === null && !s.skip)
  return steps.map(({ label, at, pending = '—', note }, i) => {
    if (at !== null) return { label, state: 'done', note: at && formatTime(at) }
    if (i === current) return { label, state: 'current', note: pending }
    const optional = label.startsWith('Prescription') || label.startsWith('Request X-ray')
    return { label, state: 'todo', note: note ?? (optional ? 'Optional' : '—') }
  })
}
