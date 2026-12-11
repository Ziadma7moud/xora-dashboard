/**
 * X-ray Upload: one slot per view the doctor requested, each with its own state machine.
 *
 *   empty ─pick→ selected ─upload→ uploading ─ok→ uploaded
 *     │            │                  └─error→ failed ─retry→ uploading
 *     ├─bad file→ invalid-type | too-large | duplicate ─pick→ …
 *     └─validation→ missing
 *   uploaded ─replace→ replace-choose ─pick→ replace-selected ─upload→ replace-uploading ─ok→ uploaded (replaced)
 *                          │                                              └─error→ replace-failed
 *                          └─bad file→ replace-rejected | replace-duplicate
 *   Every replace-* state keeps the current image; "Keep current image" goes back to uploaded.
 */
import type { UploadFile } from '@/components/ui'
import type { View } from '@/types/domain'
import type { XrayImage } from '@/types/models'

export type SlotPhase =
  | 'empty'
  | 'missing'
  | 'selected'
  | 'uploading'
  | 'failed'
  | 'invalid-type'
  | 'too-large'
  | 'duplicate'
  | 'uploaded'
  | 'replace-choose'
  | 'replace-selected'
  | 'replace-uploading'
  | 'replace-failed'
  | 'replace-rejected'
  | 'replace-duplicate'

/** A valid file chosen for a view, waiting to be uploaded. */
export type PickedFile = { file: File; hash: string; info: UploadFile }

/** The image saved for a view. `info.meta` is set when its details are unknown. */
export type CurrentImage = { info: UploadFile; hash: string | null; sizeBytes: number | null }

/** A file that was not accepted: wrong type, too large or a duplicate. */
export type RejectedFile = { name: string; size: string }

export type Slot = {
  view: View
  phase: SlotPhase
  picked?: PickedFile
  rejected?: RejectedFile
  /** The view this file is identical to. */
  duplicateOf?: View
  current?: CurrentImage
  /** 0–100 while uploading. */
  progress: number
  /** The last upload of this view replaced an earlier image. */
  replaced?: boolean
}

export type Rejection = 'type' | 'size'

export type SlotAction =
  | { type: 'picked'; view: View; picked: PickedFile }
  | { type: 'rejected'; view: View; reason: Rejection; file: RejectedFile }
  | { type: 'duplicate'; view: View; file: RejectedFile; of: View }
  | { type: 'remove'; view: View }
  | { type: 'start'; view: View }
  | { type: 'tick' }
  | { type: 'uploaded'; view: View; current: CurrentImage }
  | { type: 'failed'; view: View }
  | { type: 'cancel'; view: View }
  | { type: 'replace'; view: View }
  | { type: 'keep'; view: View }
  | { type: 'require-all' }

export const isReplacing = (s: Slot) => s.phase.startsWith('replace-')
export const isUploading = (s: Slot) => s.phase === 'uploading' || s.phase === 'replace-uploading'
/** The view has an image on the server (a replacement in progress keeps it). */
export const hasImage = (s: Slot) => s.phase === 'uploaded' || isReplacing(s)

function update(slots: Slot[], view: View, change: (s: Slot) => Slot): Slot[] {
  return slots.map((s) => (s.view === view ? change(s) : s))
}

/** A clean slot: only the saved image is kept. */
const reset = (s: Slot, phase: SlotPhase): Slot => ({
  view: s.view,
  phase,
  current: s.current,
  progress: 0,
  replaced: s.replaced,
})

function apply(s: Slot, action: SlotAction): Slot {
  const replacing = hasImage(s)
  switch (action.type) {
    case 'picked':
      return { ...reset(s, replacing ? 'replace-selected' : 'selected'), picked: action.picked }
    case 'rejected':
      return {
        ...reset(
          s,
          replacing ? 'replace-rejected' : action.reason === 'type' ? 'invalid-type' : 'too-large',
        ),
        rejected: action.file,
      }
    case 'duplicate':
      return {
        ...reset(s, replacing ? 'replace-duplicate' : 'duplicate'),
        rejected: action.file,
        duplicateOf: action.of,
      }
    case 'remove':
      return reset(s, 'empty')
    case 'start':
      return { ...s, phase: replacing ? 'replace-uploading' : 'uploading', progress: 0 }
    case 'uploaded':
      return {
        view: s.view,
        phase: 'uploaded',
        current: action.current,
        progress: 100,
        replaced: s.phase === 'replace-uploading',
      }
    case 'failed':
      return { ...s, phase: replacing ? 'replace-failed' : 'failed', progress: 0 }
    case 'cancel':
      return { ...s, phase: replacing ? 'replace-selected' : 'selected', progress: 0 }
    case 'replace':
      return reset(s, 'replace-choose')
    case 'keep':
      return reset(s, 'uploaded')
    default:
      return s
  }
}

export function slotsReducer(slots: Slot[], action: SlotAction): Slot[] {
  switch (action.type) {
    case 'tick':
      // Fake progress while the request runs (fetch reports no upload progress): eases to 90%.
      return slots.map((s) =>
        isUploading(s) && s.progress < 90
          ? {
              ...s,
              progress: Math.min(90, s.progress + Math.max(1, Math.round((90 - s.progress) / 6))),
            }
          : s,
      )
    case 'require-all':
      return slots.map((s) => (s.phase === 'empty' ? { ...s, phase: 'missing' } : s))
    default:
      return update(slots, action.view, (s) => apply(s, action))
  }
}

/** JPG/PNG, max 20 MB (contract). */
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024
const TYPES = ['image/jpeg', 'image/png']

/** Some systems give no MIME type: fall back to the extension. */
export function rejectionOf(file: File): Rejection | null {
  const typeOk = file.type ? TYPES.includes(file.type) : /\.(jpe?g|png)$/i.test(file.name)
  if (!typeOk) return 'type'
  return file.size > MAX_IMAGE_BYTES ? 'size' : null
}

/** "2.4 MB", "34 MB", "820 KB". */
export function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  const mb = bytes / (1024 * 1024)
  return `${mb >= 10 ? Math.round(mb) : mb.toFixed(1).replace(/\.0$/, '')} MB`
}

/** "JPG" / "PNG" from the MIME type or the extension. */
export function typeLabel(file: Pick<File, 'name' | 'type'>): string {
  if (file.type === 'image/jpeg') return 'JPG'
  if (file.type === 'image/png') return 'PNG'
  const ext = file.name.split('.').pop()?.toUpperCase() ?? ''
  return ext === 'JPEG' ? 'JPG' : ext
}

/**
 * The file card of a saved image. A file picked in this visit to the page already has its own
 * preview; otherwise the name, size and picture come from the server.
 */
export function savedFile(info: UploadFile, image?: XrayImage, src?: string): UploadFile {
  if (!image || info.previewUrl) return info
  return {
    name: image.fileName,
    size: formatSize(image.sizeBytes),
    type: typeLabel({ name: image.fileName, type: '' }),
    previewUrl: src,
  }
}

/**
 * The view whose saved image is identical to this file (same bytes; same name and size when the
 * bytes of the saved image are not known). Includes the slot itself for a replacement.
 */
export function duplicateOf(
  slots: Slot[],
  hash: string,
  file: Pick<File, 'name' | 'size'>,
): View | undefined {
  return slots.find(({ current }) => {
    if (!current) return false
    if (current.hash) return current.hash === hash
    return current.info.name === file.name && current.sizeBytes === file.size
  })?.view
}
