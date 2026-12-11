/** Imaging History chips, badges and file names. */
import type { HistoryEntry, HistoryState } from '@/api'
import type { BadgeStatus } from '@/types/domain'
import { rememberedImages } from '../upload/uploadMemory'

export type HistoryFilter = 'all' | HistoryState

/** Chip order in Figma; "Reanalysis required" (4268:44120) only shows when it has requests. */
export const HISTORY_FILTERS: HistoryFilter[] = [
  'all',
  'completed',
  'processing',
  'failed',
  'missing',
  'reanalysis',
]

export const FILTER_LABEL: Record<HistoryFilter, string> = {
  all: 'All',
  completed: 'AI completed',
  processing: 'Processing',
  failed: 'Failed',
  missing: 'Missing Information',
  reanalysis: 'Reanalysis required',
}

export const STATE_BADGE: Record<HistoryState, BadgeStatus> = {
  completed: 'ai-completed',
  processing: 'ai-processing',
  failed: 'ai-failed',
  missing: 'missing-information',
  reanalysis: 'reanalysis-required',
}

export function countByFilter(entries: HistoryEntry[]): Record<HistoryFilter, number> {
  const count = (f: HistoryFilter) =>
    f === 'all' ? entries.length : entries.filter((e) => e.state === f).length
  return Object.fromEntries(HISTORY_FILTERS.map((f) => [f, count(f)])) as Record<
    HistoryFilter,
    number
  >
}

/**
 * One file name per uploaded view. If the images could not be read, the name this browser
 * uploaded, else "AP view".
 */
export function historyFiles(entry: HistoryEntry): string[] {
  const memory = rememberedImages(entry.id)
  return entry.views
    .filter((view) => entry.uploadedViews.includes(view))
    .map(
      (view) =>
        entry.images.find((image) => image.view === view)?.fileName ??
        memory[view]?.fileName ??
        `${view} view`,
    )
}

export function matchesSearch(entry: HistoryEntry, search: string): boolean {
  const q = search.trim().toLowerCase()
  if (!q) return true
  return [entry.patient.fullName, entry.visitCode, ...historyFiles(entry)].some((text) =>
    text.toLowerCase().includes(q),
  )
}
