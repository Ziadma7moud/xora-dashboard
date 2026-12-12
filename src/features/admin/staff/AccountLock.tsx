import { Alert, Button, Modal } from '@/components/ui'
import { formatTime } from '@/lib/dates'
import type { AccountLock } from '@/types/models'

/** The warning under the header of a locked account (Figma 4419:51680). */
export function LockedBanner({ lock, onDismiss }: { lock: AccountLock; onDismiss: () => void }) {
  const span = Date.parse(lock.lockedAt) - Date.parse(lock.firstFailedAt)
  const minutes = Math.max(1, Math.ceil(span / 60_000))
  return (
    <Alert
      type="warning"
      title={`Account locked at ${formatTime(lock.lockedAt)}`}
      onDismiss={onDismiss}
      prominent
    >
      {lock.failedAttempts} failed sign-in attempts in {minutes}{' '}
      {minutes === 1 ? 'minute' : 'minutes'}. Confirm with the staff member before unlocking.
    </Alert>
  )
}

type DialogProps = {
  open: boolean
  name: string
  busy: boolean
  onConfirm: () => void
  onClose: () => void
}

/** "Unlock {name}?" (Figma 4419:51680). */
export function UnlockDialog({ open, name, busy, onConfirm, onClose }: DialogProps) {
  return (
    <Modal
      open={open}
      tone="destructive"
      title={`Unlock ${name}?`}
      description="The account becomes Active and can sign in again. Confirm with the staff member before unlocking."
      onClose={onClose}
      actions={
        <>
          <Button variant="neutral" disabled={busy} onClick={onClose}>
            Cancel
          </Button>
          <Button loading={busy} onClick={onConfirm}>
            Unlock account
          </Button>
        </>
      }
    />
  )
}
