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

type Timer = { state: TimerState; label: string }

/** The doctor saw the patient after this long. */
export const stoppedTimer = (waitedSeconds: number): Timer => ({
  state: 'stopped',
  label: `Seen after ${formatDuration(waitedSeconds)}`,
})

/**
 * Running timer from the seconds waited since arrival, the seconds left until the due time and the
 * allowed wait. Critical patients have no allowed wait, so they are overdue at once.
 */
export function getTimer(
  waitedSeconds: number,
  remainingSeconds: number,
  allowedSeconds: number,
): Timer {
  if (remainingSeconds <= 0) {
    return { state: 'overdue', label: `Overdue +${formatDuration(-remainingSeconds)}` }
  }
  if (remainingSeconds <= allowedSeconds * ALMOST_DUE_RATIO) {
    return { state: 'almost-due', label: `${formatDuration(remainingSeconds)} left` }
  }
  return { state: 'normal', label: `${formatDuration(waitedSeconds)} waiting` }
}
