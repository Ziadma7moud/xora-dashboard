import type { TimerState } from '@/types/domain'

/** `mm:ss` (minutes may exceed 59). */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(s / 60)
  const seconds = s % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

/**
 * "Almost due" = under 20% of the allowed wait remains
 * (assumption from the Figma Waiting Timer note, to be confirmed).
 */
const ALMOST_DUE_RATIO = 0.2

/** Derives the Waiting Timer state and its label from the waited and allowed seconds. */
export function getTimer(
  waitedSeconds: number,
  allowedSeconds: number,
  stopped = false,
): { state: TimerState; label: string } {
  if (stopped) return { state: 'stopped', label: `Seen after ${formatDuration(waitedSeconds)}` }
  const remaining = allowedSeconds - waitedSeconds
  if (remaining < 0) return { state: 'overdue', label: `Overdue +${formatDuration(-remaining)}` }
  if (remaining <= allowedSeconds * ALMOST_DUE_RATIO) {
    return { state: 'almost-due', label: `${formatDuration(remaining)} left` }
  }
  return { state: 'normal', label: `${formatDuration(waitedSeconds)} waiting` }
}
