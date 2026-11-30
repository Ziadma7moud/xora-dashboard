/** X-ray Upload copy: view card titles, status chips, the action-bar message and the checklist. */
import { formatTime } from '@/lib/dates'
import type { BadgeStatus, View } from '@/types/domain'
import type { ImagingRequest } from '@/types/models'
import { sideOf } from '../shared/requestText'
import { hasImage, isReplacing, isUploading, type Slot, type SlotPhase } from './slots'

/** "AP view · Left" (no side for a chest X-ray). */
export function viewTitle(request: Pick<ImagingRequest, 'side'>, view: View): string {
  const side = sideOf(request)
  return side ? `${view} view · ${side}` : `${view} view`
}

/** "ER-2026-00418 · Wrist X-ray · AP + Lateral · Left" */
export function examLine(request: ImagingRequest): string {
  return [request.visitCode, request.exam, request.views.join(' + '), sideOf(request)]
    .filter(Boolean)
    .join(' · ')
}

const SHORT: Record<View, string> = { AP: 'ap', Lateral: 'lat', PA: 'pa', Oblique: 'obl' }

/** "wrist_left_ap" — the file name the demo states use, as in Figma. */
export function fileBase(request: Pick<ImagingRequest, 'exam' | 'side'>, view: View): string {
  const part = request.exam
    .replace(/ X-ray$/, '')
    .toLowerCase()
    .replace(/\s+/g, '_')
  const side = request.side === 'left' || request.side === 'right' ? `_${request.side}` : ''
  return `${part}${side}_${SHORT[view]}`
}

/** Status chip on each view card (Figma "Status Badge" with the view label). */
export const CHIP: Record<SlotPhase, { status: BadgeStatus; label: string }> = {
  empty: { status: 'imaging-pending', label: 'Not uploaded' },
  missing: { status: 'missing-information', label: 'Required' },
  selected: { status: 'waiting', label: 'Ready to upload' },
  uploading: { status: 'ai-processing', label: 'Uploading' },
  failed: { status: 'ai-failed', label: 'Upload failed' },
  'invalid-type': { status: 'missing-information', label: 'Unsupported file' },
  'too-large': { status: 'missing-information', label: 'File too large' },
  duplicate: { status: 'missing-information', label: 'Duplicate image' },
  uploaded: { status: 'completed', label: 'Uploaded' },
  'replace-choose': { status: 'completed', label: 'Uploaded' },
  'replace-selected': { status: 'waiting', label: 'Ready to replace' },
  'replace-uploading': { status: 'ai-processing', label: 'Uploading' },
  'replace-failed': { status: 'missing-information', label: 'Replacement failed' },
  'replace-rejected': { status: 'missing-information', label: 'Replacement rejected' },
  'replace-duplicate': { status: 'missing-information', label: 'Duplicate image' },
}

export function chipOf(slot: Slot) {
  const chip = CHIP[slot.phase]
  return isUploading(slot) ? { ...chip, label: `Uploading ${slot.progress}%` } : chip
}

/** "AP", "AP and Lateral", "AP, Lateral and PA" */
export function joinViews(views: View[]): string {
  return views.length <= 1
    ? (views[0] ?? '')
    : `${views.slice(0, -1).join(', ')} and ${views[views.length - 1]}`
}

/** "both views are", "the PA view is", "all views are" */
function allViews(count: number): string {
  return count === 1 ? 'the view is' : count === 2 ? 'both views are' : 'all views are'
}

/** "Upload both AP and Lateral views to start AI analysis." */
function startText(views: View[]): string {
  if (views.length === 1) {
    return `Upload the ${views[0]} view to start AI analysis. Only the views the doctor requested are shown.`
  }
  const both = views.length === 2 ? 'both ' : 'all '
  return `Upload ${both}${joinViews(views)} views to start AI analysis.`
}

function replacementText(slot: Slot): string {
  const v = slot.view
  switch (slot.phase) {
    case 'replace-choose':
      return `Choose ${v} replacement · Current ${v} is kept until upload · Previous AI analysis clears after success`
    case 'replace-selected':
      return `${v} replacement ready · Current ${v} is kept until upload · Previous AI analysis clears after success`
    case 'replace-uploading':
      return `Uploading ${v} replacement... · Current ${v} is kept until upload · AI result cleared after success`
    case 'replace-failed':
      return `${v} replacement upload failed · Current ${v} image kept · Previous AI analysis not changed`
    case 'replace-duplicate':
      return `${v} replacement not accepted · Duplicate of ${slot.duplicateOf} · Current ${v} image kept · AI result unchanged`
    default:
      return `${v} replacement not accepted · Current ${v} image kept · Previous AI analysis not changed`
  }
}

const PROBLEM: SlotPhase[] = ['failed', 'invalid-type', 'too-large', 'duplicate']
const ERROR: SlotPhase[] = ['failed', 'invalid-type', 'too-large', 'missing']

/** The message on the left of the action bar; `error` shows it in red. */
export function actionBarText(
  slots: Slot[],
  request: Pick<ImagingRequest, 'visitCode'> & { uploadedAt: string | null },
): { text: string; error: boolean } {
  const views = slots.map((s) => s.view)
  const replacing = slots.find(isReplacing)
  if (replacing) return { text: replacementText(replacing), error: false }

  if (slots.every(hasImage)) {
    const replaced = slots.find((s) => s.replaced)
    if (replaced) {
      return {
        text: `${replaced.view} replaced · Previous AI analysis cleared · AI re-analysis starting automatically`,
        error: false,
      }
    }
    const at = request.uploadedAt ? ` at ${formatTime(request.uploadedAt)}` : ''
    return {
      text: `${joinViews(views)} uploaded${at} · linked to ${request.visitCode} · AI analysis starts automatically`,
      error: false,
    }
  }

  const error = slots.some((s) => ERROR.includes(s.phase))
  if (slots.some((s) => s.phase === 'missing') || slots.every((s) => s.phase === 'empty')) {
    return { text: startText(views), error }
  }

  const selected = slots.filter((s) => s.phase === 'selected')
  const anyUploaded = slots.some(hasImage)
  const parts: string[] = []
  const groupSelected = selected.length > 1
  if (groupSelected) parts.push(`${joinViews(selected.map((s) => s.view))} ready to upload`)
  for (const s of slots) {
    const v = s.view
    if (s.phase === 'selected' && !groupSelected) parts.push(`${v} ready to upload`)
    if (s.phase === 'uploading') parts.push(`Uploading ${v} view...`)
    if (s.phase === 'uploaded') parts.push(`${v} uploaded`)
    if (s.phase === 'failed') parts.push(`${v} upload failed`)
    if (s.phase === 'invalid-type') parts.push(`${v} file not accepted`)
    if (s.phase === 'too-large') parts.push(`${v} file too large`)
    if (s.phase === 'duplicate') parts.push(`${v} is a duplicate of ${s.duplicateOf}`)
    if (s.phase === 'empty' && anyUploaded) parts.push(`${v} view still required`)
  }

  const problems = slots.filter((s) => PROBLEM.includes(s.phase)).length
  const remaining = slots.filter((s) => !hasImage(s)).length
  let tail: string
  if (slots.some(isUploading) || problems > 1) {
    tail = `AI analysis starts after ${allViews(views.length)} uploaded`
  } else if (problems === 1) {
    tail = 'AI analysis has not started'
  } else if (selected.length > 1 && selected.length === remaining) {
    tail = `AI analysis starts after ${views.length === 2 ? 'both' : 'all'} are uploaded`
  } else if (anyUploaded && selected.length === 0) {
    tail = startText(views)
  } else {
    tail =
      views.length === 1
        ? `Upload the ${views[0]} view to start AI analysis`
        : `Upload ${views.length === 2 ? 'both' : 'all'} ${joinViews(views)} to start AI analysis`
  }
  return { text: [...parts, tail].join(' · '), error }
}

export type CheckState = 'done' | 'todo' | 'error'

/** "Before you upload" checklist, ticked as the views move on. */
export function checklist(
  slots: Slot[],
  visitCode: string,
): { label: string; state: CheckState }[] {
  const badFile = slots.some((s) => s.phase === 'invalid-type' || s.phase === 'too-large')
  const anyFile = slots.some((s) => s.picked || hasImage(s))
  const complete = slots.every((s) => s.phase === 'uploaded')
  return [
    { label: 'Patient identity verified', state: 'done' },
    {
      label: 'JPG or PNG files, up to 20 MB each',
      state: badFile ? 'error' : anyFile ? 'done' : 'todo',
    },
    { label: 'One view per file, side marker visible', state: complete ? 'done' : 'todo' },
    { label: `Image linked to ${visitCode}`, state: complete ? 'done' : 'todo' },
  ]
}
