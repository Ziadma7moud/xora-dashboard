import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { completeVisit } from '@/api'
import { Button, Modal } from '@/components/ui'
import { formatTime } from '@/lib/dates'
import type { Visit } from '@/types/models'
import { doctorPaths } from '../shared/caseText'
import { useCompletedCase } from '../shared/useCompletedCase'
import { failureText, useRefreshCases } from '../shared/useTakeCase'

/**
 * Confirm (Figma 4044:20812) → Completing (4044:20975) → Case completed (4044:21139), or Could
 * not complete (4044:21294) with a retry.
 */
export function CompleteCaseDialog({ visit, onClose }: { visit: Visit; onClose: () => void }) {
  const navigate = useNavigate()
  const refresh = useRefreshCases()
  const name = visit.patient.fullName
  const complete = useMutation({
    mutationFn: () => completeVisit(visit.id),
    onSuccess: (done) => {
      useCompletedCase.getState().show({ name, at: done.completedAt ?? new Date().toISOString() })
      void refresh()
    },
    onError: () => void refresh(),
  })

  if (complete.isSuccess) {
    const at = formatTime(complete.data.completedAt ?? new Date().toISOString())
    return (
      <Modal
        open
        scrim="light"
        tone="success"
        title="Case completed"
        description={`${name}’s case was closed at ${at}. Reports are available to permitted staff.`}
        onClose={onClose}
        actions={
          <Button onClick={() => navigate(doctorPaths.cases)}>Back to assigned cases</Button>
        }
      />
    )
  }
  if (complete.isPending) {
    return (
      <Modal
        open
        scrim="light"
        tone="loading"
        title="Completing case…"
        description="Saving the final status. Keep this window open."
        // The X stays visible as in Figma; the request cannot be taken back.
        onClose={() => {}}
        actions={
          <>
            <Button variant="neutral" disabled>
              Cancel
            </Button>
            <Button loading>Completing</Button>
          </>
        }
      />
    )
  }
  if (complete.isError) {
    return (
      <Modal
        open
        scrim="light"
        tone="failure"
        title="Could not complete the case"
        description={`Nothing was lost. ${failureText(complete.error)}`}
        onClose={onClose}
        actions={
          <>
            <Button variant="neutral" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={() => complete.mutate()}>Retry</Button>
          </>
        }
      />
    )
  }
  return (
    <Modal
      open
      scrim="light"
      title="Complete this case?"
      description={`The case will close and ${name} will leave the active queue. Documents become available to permitted staff.`}
      onClose={onClose}
      actions={
        <>
          <Button variant="neutral" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => complete.mutate()}>Complete case</Button>
        </>
      }
    />
  )
}
