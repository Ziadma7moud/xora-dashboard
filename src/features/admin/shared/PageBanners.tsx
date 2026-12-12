import { useState } from 'react'
import { Alert } from '@/components/ui'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { formatTime } from '@/lib/dates'

type Props = {
  /** A read failed with nothing to fall back on. */
  failed: boolean
  /** Time of the newest successful read (0 = none yet). */
  lastUpdatedAt: number
  /** "Could not load staff accounts" */
  errorTitle: string
  onRetry: () => void
  errorText?: string
  /** Second half of the offline message. */
  offlineText?: string
}

/**
 * The two banners every Admin page can show under its title: "You are offline" (with the last
 * known data on screen) and the red load error with Retry (Figma User Management 4237:39524 and
 * 4046:25047). Closing one hides it until the state changes again.
 */
export function PageBanners({
  failed,
  lastUpdatedAt,
  errorTitle,
  onRetry,
  errorText = 'Check your connection and try again.',
  offlineText = 'Changes cannot be saved until you reconnect.',
}: Props) {
  const online = useOnlineStatus()
  const [dismissed, setDismissed] = useState({ error: false, offline: false })
  const [last, setLast] = useState({ online, failed })

  // Show a banner again the next time its state starts.
  if (last.online !== online || last.failed !== failed) {
    setLast({ online, failed })
    setDismissed((d) => ({
      error: last.failed !== failed ? false : d.error,
      offline: last.online !== online ? false : d.offline,
    }))
  }

  const lastKnown = lastUpdatedAt
    ? `Showing last known data from ${formatTime(new Date(lastUpdatedAt).toISOString())}. `
    : ''
  return (
    <>
      {!online && !dismissed.offline && (
        <Alert
          type="warning"
          title="You are offline"
          onDismiss={() => setDismissed((d) => ({ ...d, offline: true }))}
        >
          {lastKnown}
          {offlineText}
        </Alert>
      )}
      {online && failed && !dismissed.error && (
        <Alert
          type="error"
          prominent
          title={errorTitle}
          actionLabel="Retry"
          onAction={onRetry}
          onDismiss={() => setDismissed((d) => ({ ...d, error: true }))}
        >
          {errorText}
        </Alert>
      )}
    </>
  )
}
