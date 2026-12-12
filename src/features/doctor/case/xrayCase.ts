import { HAS_IMAGE_FILES } from '@/api'
import type { AIResultState, BoundingBox } from '@/components/ui'
import { formatTime } from '@/lib/dates'
import type { AiComparison, View } from '@/types/domain'
import type { CaseBundle, XrayImage } from '@/types/models'

export const COMPARISON_LABEL: Record<AiComparison, string> = {
  agree: 'Agree with the AI finding',
  disagree: 'Disagree — different finding',
  unclear: 'Unclear — more imaging needed',
}

/** One requested view with its image, if radiology uploaded it. */
export type CaseView = { view: View; image: XrayImage | null }

/** The newest X-ray order of the case with its views, in the order the doctor asked for them. */
export function caseXray({ imagingRequests, images }: CaseBundle) {
  const request = imagingRequests.at(-1)
  if (!request) return null
  const views = request.views.map((view): CaseView => ({
    view,
    image: images.find((i) => i.imagingRequestId === request.id && i.view === view) ?? null,
  }))
  return { request, views, allReviewed: views.every((v) => v.image?.reviewedByDoctor) }
}

/** "Uploaded 10:38 · Not reviewed" under the name of a view; "Low quality" once it must be retaken. */
export function viewStatus(image: XrayImage | null, broken: boolean, lowQuality = false): string {
  if (!image) return 'Missing image · Imaging pending'
  let state = image.reviewedByDoctor ? 'Reviewed' : 'Not reviewed'
  if (lowQuality) state = 'Low quality'
  if (broken) state = 'Cannot open'
  return `Uploaded ${formatTime(image.uploadedAt)} · ${state}`
}

/** AI boxes of one image, from fractions (contract) to percent (viewer). */
export function boxesOf({ analysis }: CaseBundle, image: XrayImage | null): BoundingBox[] {
  return (analysis?.boxes ?? [])
    .filter((b) => b.imageId === image?.id)
    .map((b) => ({
      x: b.x * 100,
      y: b.y * 100,
      width: b.w * 100,
      height: b.h * 100,
      // The mock has no picture, so its box is a sample as in Figma.
      ...(!HAS_IMAGE_FILES && { label: 'AI: suspected area (sample)' }),
    }))
}

/** State of the AI card before the doctor opens the result in the viewer. */
export function aiState({ analysis }: CaseBundle): AIResultState {
  if (!analysis) return 'waiting'
  const states: Record<string, AIResultState> = {
    processing: 'processing',
    completed: 'doctor-review',
    failed: analysis.escalatedAt ? 'escalated' : 'failed',
  }
  return states[analysis.status] ?? 'waiting'
}

/** "AP and Lateral views" */
export const viewsSentence = (views: View[]) =>
  `${views.join(' and ')} ${views.length === 1 ? 'view' : 'views'}`
