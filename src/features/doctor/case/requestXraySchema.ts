import { z } from 'zod'
import type { ImagingRequestInput } from '@/types/models'

/**
 * X-ray types and the injured areas each one covers. The contract takes free text and has no list;
 * Figma shows only "Wrist X-ray" and "Distal radius / wrist".
 */
export const EXAM_AREAS: Record<string, string[]> = {
  'Wrist X-ray': ['Distal radius / wrist', 'Scaphoid'],
  'Hand X-ray': ['Hand', 'Finger'],
  'Forearm X-ray': ['Forearm'],
  'Elbow X-ray': ['Elbow'],
  'Shoulder X-ray': ['Shoulder', 'Clavicle'],
  'Hip X-ray': ['Hip'],
  'Knee X-ray': ['Knee'],
  'Ankle X-ray': ['Ankle'],
  'Foot X-ray': ['Foot', 'Toe'],
}
export const ALL_AREAS = Object.values(EXAM_AREAS).flat()
export const VIEWS = ['AP', 'Lateral', 'PA', 'Oblique'] as const

export const requestXraySchema = z.object({
  exam: z.string().min(1, 'Select an X-ray type.'),
  bodyPart: z.string().min(1, 'Select the injured body area.'),
  side: z
    .enum(['right', 'left'])
    .nullable()
    .refine((side) => side !== null, 'Select a side.'),
  views: z.array(z.enum(VIEWS)).min(1, 'Select at least one view.'),
  clinicalNote: z.string(),
  positioningNote: z.string(),
})
export type RequestXrayValues = z.input<typeof requestXraySchema>

export const emptyRequest: RequestXrayValues = {
  exam: '',
  bodyPart: '',
  side: null,
  views: [],
  clinicalNote: '',
  positioningNote: '',
}

export function toRequestInput(values: RequestXrayValues): ImagingRequestInput {
  const { exam, bodyPart, side, views, clinicalNote, positioningNote } = values
  return {
    exam,
    bodyPart,
    side: side ?? 'none',
    // Same order as on the form ("AP + Lateral"), whatever was ticked first.
    views: VIEWS.filter((v) => views.includes(v)),
    ...(clinicalNote.trim() && { clinicalNote: clinicalNote.trim() }),
    ...(positioningNote.trim() && { positioningNote: positioningNote.trim() }),
  }
}
