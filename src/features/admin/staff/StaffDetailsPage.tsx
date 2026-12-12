import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Button, EmptyState, SkeletonList } from '@/components/ui'
import { ApiError } from '@/api'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { toast } from '@/store/toastStore'
import { adminPaths, editUserPath } from '../shared/adminText'
import { PageBanners } from '../shared/PageBanners'
import { LockedBanner, UnlockDialog } from './AccountLock'
import { DeactivateDialog } from './DeactivateDialog'
import { AccountDetailsCard, RolePermissionsCard } from './StaffDetailCards'
import { StaffHeaderCard } from './StaffHeaderCard'
import { useSetStatus, useStaffMember, useUnlock } from './useStaffMember'

/**
 * Admin › Staff details (`/admin/users/:userId`). Figma: Default 4048:25019, Deactivate confirm
 * 4268:43316, Deactivated 4268:43391, Unlock 4419:51680 / 4419:51740. Demo keys: L loading · E load error · O offline · F failure.
 */
export function StaffDetailsPage() {
  const { userId = '' } = useParams()
  const navigate = useNavigate()
  const [forced, setForced] = useState<'loading' | 'error' | null>(null)
  const [confirming, setConfirming] = useState(false)
  const query = useStaffMember(userId)
  const status = useSetStatus(userId)
  const unlock = useUnlock(userId)
  const [unlocking, setUnlocking] = useState(false)
  /** The lock whose warning was closed: a new lock shows it again. */
  const [dismissedLock, setDismissedLock] = useState<string | null>(null)

  const toggle = (view: 'loading' | 'error') => setForced((v) => (v === view ? null : view))
  useDemoKeys({
    L: () => toggle('loading'),
    E: () => toggle('error'),
    O: () => useDemoStore.getState().toggleOffline(),
    F: () => useDemoStore.getState().armFailure(),
  })

  const user = forced ? undefined : query.data
  const failed = forced === 'error' || (query.isError && !query.data)
  const notFound = failed && query.error instanceof ApiError && query.error.status === 404
  const retry = () => {
    setForced(null)
    void query.refetch()
  }

  const deactivate = () =>
    status.mutate('inactive', {
      onSuccess: (updated) => {
        setConfirming(false)
        toast({
          type: 'success',
          title: 'Account deactivated',
          message: `${updated.name} is now Inactive and cannot sign in.`,
        })
      },
      onError: (error) => {
        setConfirming(false)
        toast({
          type: 'error',
          title: 'Could not deactivate the account',
          message: error.message,
        })
      },
    })

  const confirmUnlock = () =>
    unlock.mutate(undefined, {
      onSuccess: (updated) => {
        setUnlocking(false)
        toast({
          type: 'success',
          title: 'Account unlocked',
          message: `${updated.name} is now Active and can sign in.`,
        })
      },
      onError: (error) => {
        setUnlocking(false)
        toast({ type: 'error', title: 'Could not unlock the account', message: error.message })
      },
    })

  return (
    <div className="flex flex-col gap-4">
      <PageBanners
        failed={failed && !notFound}
        lastUpdatedAt={query.dataUpdatedAt}
        errorTitle="Could not load this account"
        onRetry={retry}
      />
      {user ? (
        <>
          <StaffHeaderCard
            user={user}
            onDeactivate={() => setConfirming(true)}
            onEdit={() => navigate(editUserPath(user.id))}
            onUnlock={() => setUnlocking(true)}
          />
          {user.lock && dismissedLock !== user.lock.lockedAt && (
            <LockedBanner
              lock={user.lock}
              onDismiss={() => setDismissedLock(user.lock!.lockedAt)}
            />
          )}
          <UnlockDialog
            open={unlocking}
            name={user.name}
            busy={unlock.isPending}
            onConfirm={confirmUnlock}
            onClose={() => setUnlocking(false)}
          />
          <div className="grid grid-cols-[minmax(0,560fr)_minmax(0,508fr)] items-start gap-4">
            <AccountDetailsCard user={user} />
            <RolePermissionsCard user={user} onManage={() => navigate(adminPaths.roles)} />
          </div>
          <DeactivateDialog
            open={confirming}
            name={user.name}
            busy={status.isPending}
            onConfirm={deactivate}
            onClose={() => setConfirming(false)}
          />
        </>
      ) : failed ? (
        <EmptyState
          type={notFound ? 'no-results' : 'error'}
          className="mx-auto py-18"
          title={notFound ? 'Staff member not found' : 'Could not load this account'}
          description={
            notFound
              ? 'This account does not exist or was removed.'
              : 'We could not reach the server. Try again in a moment.'
          }
          action={
            notFound ? (
              <Button variant="neutral" onClick={() => navigate(adminPaths.users)}>
                Back to User Management
              </Button>
            ) : (
              <Button onClick={retry}>Retry</Button>
            )
          }
        />
      ) : (
        <div className="rounded-xl border border-gray-100 bg-gray-25 p-6">
          <SkeletonList rows={5} label="Loading the account…" />
        </div>
      )}
    </div>
  )
}
