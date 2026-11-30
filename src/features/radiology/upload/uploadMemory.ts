/**
 * What this browser uploaded per request and view: file name, size, type and a hash of the bytes.
 * The radiographer cannot read image details back (`GET /visits/{id}/images` is doctor-only,
 * docs/figma-issues.md), so the file card and the duplicate check use this after a reload.
 * Missing data is fine: the card then shows "<View> view · Uploaded".
 */
import type { View } from '@/types/domain'

export type RememberedImage = {
  fileName: string
  sizeBytes: number
  type: string
  hash: string
}

type Memory = Record<string, Partial<Record<View, RememberedImage>>>

const KEY = 'xora-xray-uploads'

function load(): Memory {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Memory) : {}
  } catch {
    return {}
  }
}

export function rememberedImages(requestId: string): Partial<Record<View, RememberedImage>> {
  return load()[requestId] ?? {}
}

export function rememberImage(requestId: string, view: View, image: RememberedImage) {
  try {
    const memory = load()
    memory[requestId] = { ...memory[requestId], [view]: image }
    localStorage.setItem(KEY, JSON.stringify(memory))
  } catch {
    // Storage blocked or full: the page still works, without file details after a reload.
  }
}
