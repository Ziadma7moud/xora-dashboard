import { Button, Modal } from '@/components/ui'

type Props = {
  open: boolean
  name: string
  busy: boolean
  onConfirm: () => void
  onClose: () => void
}

/** "Deactivate Dr. Karim Adel?" confirmation (Figma 4268:43316, 4049:26498). */
export function DeactivateDialog({ open, name, busy, onConfirm, onClose }: Props) {
  return (
    <Modal
      open={open}
      tone="destructive"
      title={`Deactivate ${name}?`}
      description="Takes effect now. The account becomes Inactive and cannot sign in. Records and audit history are kept."
      onClose={onClose}
      actions={
        <>
          <Button variant="neutral" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" loading={busy} onClick={onConfirm}>
            Deactivate
          </Button>
        </>
      }
    />
  )
}
