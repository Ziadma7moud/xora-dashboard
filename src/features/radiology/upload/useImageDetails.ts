import { useState } from 'react'
import type { Side } from '@/types/domain'
import type { ImagingRequest, XrayImage } from '@/types/models'

/**
 * "Image details": what is typed on this screen, else what the last upload saved, else the side
 * on the doctor's order. The values are sent with each image.
 */
export function useImageDetails(
  request: Pick<ImagingRequest, 'side'>,
  images: XrayImage[] | undefined,
) {
  const [typed, setTyped] = useState<{ side?: Side; note?: string }>({})
  const saved = images?.at(-1)
  const ordered = request.side === 'none' ? undefined : request.side
  const side = typed.side ?? saved?.side ?? ordered
  const note = typed.note ?? saved?.technicianNote ?? ''
  const edited = typed.side !== undefined || typed.note !== undefined

  return {
    side,
    note,
    /** Typed something the last upload does not have. */
    changed: edited && (side !== saved?.side || note.trim() !== (saved?.technicianNote ?? '')),
    setSide: (next: Side) => setTyped((t) => ({ ...t, side: next })),
    setNote: (next: string) => setTyped((t) => ({ ...t, note: next })),
  }
}

export type ImageDetailsForm = ReturnType<typeof useImageDetails>
