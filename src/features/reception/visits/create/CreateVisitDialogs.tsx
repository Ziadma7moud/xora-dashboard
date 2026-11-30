import { Button, Modal } from '@/components/ui'
import type { Patient } from '@/types/models'
import { pronouns } from '../shared/visitText'

/**
 * "Confirm emergency visit" (2549:48601), which turns into "Creating the visit..." (2549:48736)
 * while the request runs. Nothing can be closed until it finishes.
 */
export function ConfirmVisitDialog({
  open,
  creating,
  patient,
  onCancel,
  onConfirm,
}: {
  open: boolean
  creating: boolean
  patient: Patient
  onCancel: () => void
  onConfirm: () => void
}) {
  const { object } = pronouns(patient.gender)
  return (
    <Modal
      open={open || creating}
      tone={creating ? 'loading' : 'info'}
      title={creating ? 'Creating the visit...' : 'Confirm emergency visit'}
      description={
        creating
          ? `Linking it to the patient record and adding ${object} to the queue. Please keep this window open.`
          : `Create an emergency visit for ${patient.fullName} and add ${object} to the queue?`
      }
      // The X stays drawn while saving (2549:48736) but does nothing until the request ends.
      onClose={creating ? () => {} : onCancel}
      actions={
        <>
          <Button variant="neutral" disabled={creating} onClick={onCancel}>
            Cancel
          </Button>
          <Button loading={creating} onClick={onConfirm}>
            {creating ? 'Saving' : 'Confirm visit'}
          </Button>
        </>
      }
    />
  )
}

/** "Discard this visit?" — Cancel with unsaved details (2549:49344). */
export function DiscardVisitDialog({
  open,
  onKeepEditing,
  onDiscard,
}: {
  open: boolean
  onKeepEditing: () => void
  onDiscard: () => void
}) {
  return (
    <Modal
      open={open}
      tone="warning"
      title="Discard this visit?"
      description="The visit has not been created. If you leave now, the details you entered will be lost."
      onClose={onKeepEditing}
      actions={
        <>
          <Button variant="neutral" onClick={onKeepEditing}>
            Keep editing
          </Button>
          <Button variant="destructive" onClick={onDiscard}>
            Discard changes
          </Button>
        </>
      }
    />
  )
}
