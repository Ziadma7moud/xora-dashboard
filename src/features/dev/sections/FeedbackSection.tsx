import { useState } from 'react'
import {
  AccountStatusBadge,
  Alert,
  Button,
  EmptyState,
  Modal,
  ModalPanel,
  PriorityBadge,
  SkeletonRow,
  StatusBadge,
  Toast,
  WaitingTimer,
} from '@/components/ui'
import { toast } from '@/store/toastStore'
import type { BadgeStatus } from '@/types/domain'
import { DevItem, DevSection } from '../DevSection'

const statuses: BadgeStatus[] = [
  'waiting',
  'called',
  'being-reviewed',
  'completed',
  'cancelled',
  'missing-information',
  'imaging-pending',
  'ai-processing',
  'ai-completed',
  'ai-failed',
  'overdue',
]

export function FeedbackSection() {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <DevSection id="feedback" title="Badges, timers and feedback">
      <DevItem name="Priority Badge" node="2014:42">
        {(['critical', 'urgent', 'normal'] as const).map((level) => (
          <div key={level} className="flex items-center gap-6">
            <PriorityBadge level={level} />
            <PriorityBadge level={level} size="lg" />
          </div>
        ))}
      </DevItem>
      <DevItem name="Status Badge" node="2014:77">
        {statuses.map((s) => (
          <StatusBadge key={s} status={s} />
        ))}
      </DevItem>
      <DevItem name="Account Status Badge" node="4024:3140">
        <AccountStatusBadge status="active" />
        <AccountStatusBadge status="inactive" />
        <AccountStatusBadge status="invited" />
        <AccountStatusBadge status="locked" />
      </DevItem>
      <DevItem
        name="Waiting Timer"
        node="2014:119"
        className="grid grid-cols-4 justify-items-start"
      >
        <WaitingTimer state="normal" label="12:45 waiting" />
        <WaitingTimer state="normal" label="12:45 waiting" size="compact" />
        <WaitingTimer state="almost-due" label="02:10 left" />
        <WaitingTimer state="almost-due" label="02:10 left" size="compact" />
        <WaitingTimer state="overdue" label="Overdue +04:12" />
        <WaitingTimer state="overdue" label="Overdue +04:12" size="compact" />
        <WaitingTimer state="stopped" label="Seen after 08:30" />
        <WaitingTimer state="stopped" label="Seen after 08:30" size="compact" />
      </DevItem>
      <DevItem name="Alert" node="2014:197" className="grid grid-cols-2">
        <Alert type="info" title="Information" onDismiss={() => {}}>
          Imaging results are shared with the doctor automatically.
        </Alert>
        <Alert type="info" title="Information" actionLabel="View" onDismiss={() => {}}>
          Imaging results are shared with the doctor automatically.
        </Alert>
        <Alert type="success" title="Saved successfully" onDismiss={() => {}}>
          The patient record has been updated.
        </Alert>
        <Alert type="success" title="Saved successfully" actionLabel="View" onDismiss={() => {}}>
          The patient record has been updated.
        </Alert>
        <Alert type="warning" title="Attention required" onDismiss={() => {}}>
          Reconnect to the internet to log in.
        </Alert>
        <Alert type="warning" title="Attention required" actionLabel="View" onDismiss={() => {}}>
          Some required information is missing.
        </Alert>
        <Alert type="error" title="Could not save" onDismiss={() => {}}>
          The visit was not created. Check your connection and try again.
        </Alert>
        <Alert type="error" title="Could not save" actionLabel="Retry" onDismiss={() => {}}>
          Check your connection and try again.
        </Alert>
      </DevItem>
      <DevItem name="Toast" node="2014:235">
        <Toast
          type="info"
          title="Information"
          message="Imaging results are shared with the doctor automatically."
          onDismiss={() => {}}
        />
        <Toast
          type="success"
          title="Saved successfully"
          message="The patient record has been updated."
          onDismiss={() => {}}
        />
        <Toast
          type="warning"
          title="Attention required"
          message="Some required information is missing."
          onDismiss={() => {}}
        />
        <Toast
          type="error"
          title="Could not save"
          message="The visit was not created. Check your connection and try again."
          onDismiss={() => {}}
        />
        <Button
          variant="neutral"
          onClick={() =>
            toast({
              type: 'success',
              title: 'Saved successfully',
              message: 'The patient record has been updated.',
            })
          }
        >
          Show live toast
        </Button>
      </DevItem>
      <DevItem name="Empty State" node="2014:263">
        <EmptyState
          title="No patients waiting"
          description="New emergency visits will appear here as soon as they are added to the queue."
        />
        <EmptyState
          type="no-results"
          title="No matching patients"
          description="Check the spelling or try the national ID or phone number. You can also register a new patient."
          action={<Button variant="neutral">Register new patient</Button>}
        />
        <EmptyState
          type="error"
          title="Could not load data"
          description="We could not reach the server. Check your connection and try again."
          action={<Button>Retry</Button>}
        />
      </DevItem>
      <DevItem name="Skeleton Row" node="2014:264">
        <SkeletonRow className="w-[480px]" />
      </DevItem>
      <DevItem name="Modal" node="2015:117" className="items-start">
        <ModalPanel
          title="Confirm emergency visit"
          description="Review the details before adding this patient to the priority queue."
          onClose={() => {}}
          actions={
            <>
              <Button variant="neutral">Cancel</Button>
              <Button>Confirm visit</Button>
            </>
          }
        />
        <ModalPanel
          tone="destructive"
          title="Deactivate this account?"
          description="The user will lose access immediately. This can be reversed by an Admin."
          onClose={() => {}}
          actions={
            <>
              <Button variant="neutral">Cancel</Button>
              <Button variant="destructive">Deactivate</Button>
            </>
          }
        />
        <ModalPanel
          tone="loading"
          title="Saving patient record…"
          description="Please keep this window open until saving finishes."
          onClose={() => {}}
          actions={
            <>
              <Button variant="neutral" disabled>
                Cancel
              </Button>
              <Button loading>Saving</Button>
            </>
          }
        />
        <ModalPanel
          tone="success"
          title="Visit created"
          description="The patient was added to the priority queue."
          onClose={() => {}}
          actions={<Button>Done</Button>}
        />
        <ModalPanel
          tone="failure"
          title="Could not save changes"
          description="Your changes were not saved. Check your connection and try again."
          onClose={() => {}}
          actions={
            <>
              <Button variant="neutral">Cancel</Button>
              <Button>Retry</Button>
            </>
          }
        />
        <ModalPanel
          tone="warning"
          title="Leave without saving?"
          description="You have unsaved changes. If you leave now they will be lost."
          onClose={() => {}}
          actions={
            <>
              <Button variant="neutral">Keep editing</Button>
              <Button variant="destructive">Discard changes</Button>
            </>
          }
        />
        <Button variant="neutral" onClick={() => setModalOpen(true)}>
          Open live modal
        </Button>
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Confirm emergency visit"
          description="Review the details before adding this patient to the priority queue."
          actions={
            <>
              <Button variant="neutral" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setModalOpen(false)}>Confirm visit</Button>
            </>
          }
        />
      </DevItem>
    </DevSection>
  )
}
