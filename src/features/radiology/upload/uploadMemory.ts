/**
 * What this browser uploaded per request and view: file name, size, type and a hash of the bytes.
 * The saved images come from `GET /visits/{id}/images`, but the API gives no hash, so the
 * duplicate check uses this after a reload. It also names a file until the images load.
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
