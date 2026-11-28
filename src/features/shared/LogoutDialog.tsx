import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { logout } from '@/api'
import { Button, Modal } from '@/components/ui'
import { useAuthStore } from '@/store/authStore'

/** "Log out of Xora?" confirmation (Figma overlay 4059:33328). */
export function LogoutDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const signOut = useAuthStore((s) => s.signOut)
  const mutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      signOut()
      queryClient.clear()
      navigate('/login', { replace: true })
    },
  })

  return (
    <Modal
      open={open}
      onClose={mutation.isPending ? undefined : onClose}
      scrim="light"
      tone="logout"
      title="Log out of Xora?"
      description="You will need to sign in again to see patient information."
      actions={
        <>
          <Button variant="neutral" disabled={mutation.isPending} onClick={onClose}>
            Cancel
          </Button>
          <Button loading={mutation.isPending} onClick={() => mutation.mutate()}>
            Log out
          </Button>
        </>
      }
    />
  )
}
