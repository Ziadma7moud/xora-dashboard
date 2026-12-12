import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { ApiError } from '@/api'
import { Alert, Button, EmptyState, Modal, PageTitle, Tabs, type TabItem } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { useCurrentUser } from '@/features/shared/profile/useCurrentUser'
import { formatTime } from '@/lib/dates'
import { toast } from '@/store/toastStore'
import type { Role } from '@/types/domain'
import type { Permission, RoleInfo } from '@/types/models'
import { adminPaths, rolePlural } from '../shared/adminText'
import { PageBanners } from '../shared/PageBanners'
import { PermissionMatrix } from './PermissionMatrix'
import { RoleCards, RoleCardsSkeleton } from './RoleCards'
import { CARD_ORDER } from './roleOrder'
import { useRoles, useSaveRoles, type Draft } from './useRoles'

type TabValue = 'roles' | 'permissions'
const tabs: TabItem<TabValue>[] = [
  { value: 'roles', label: 'Roles' },
  { value: 'permissions', label: 'Permissions' },
]

const sameSet = (a: Permission[], b: Permission[]) =>
  a.length === b.length && a.every((p) => b.includes(p))

/** "12 receptionists and 24 doctors" for the confirmation text. */
function affected(roles: RoleInfo[]): string {
  const parts = roles.map((r) => `${r.staffCount} ${rolePlural[r.key].toLowerCase()}`)
  return parts.length > 1
    ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`
    : (parts[0] ?? '')
}

/**
 * Admin › Roles & Permissions (`/admin/roles?tab=permissions`). Figma: Roles 4049:26846,
 * Permissions 4050:26853, unsaved 4050:27206, confirm 4050:27559, saved 4050:27930, loading
 * 4237:40523, error 4237:40745. Demo keys: L loading · E error · O offline · F next save fails.
 */
export function RolesPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab: TabValue = params.get('tab') === 'permissions' ? 'permissions' : 'roles'
  const [forced, setForced] = useState<'loading' | 'error' | null>(null)
  const [draft, setDraft] = useState<Draft>({})
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const { data: me } = useCurrentUser()
  const query = useRoles()
  const save = useSaveRoles()

  const toggle = (view: 'loading' | 'error') => setForced((v) => (v === view ? null : view))
  useDemoKeys({
    L: () => toggle('loading'),
    E: () => toggle('error'),
    O: () => useDemoStore.getState().toggleOffline(),
    F: () => useDemoStore.getState().armFailure(),
  })

  const roles = forced ? undefined : query.data
  const failed = forced === 'error' || (query.isError && !query.data)
  const retry = () => {
    setForced(null)
    void query.refetch()
  }
  const setTab = (value: TabValue) =>
    setParams(value === 'roles' ? {} : { tab: value }, { replace: true })

  const changes = roles
    ? roles.reduce(
        (n, r) =>
          n +
          (draft[r.key]
            ? [...new Set([...r.permissions, ...draft[r.key]!])].filter(
                (p) => r.permissions.includes(p) !== draft[r.key]!.includes(p),
              ).length
            : 0),
        0,
      )
    : 0

  const onToggle = (role: RoleInfo, permission: Permission, on: boolean) => {
    const current = draft[role.key] ?? role.permissions
    const next = on
      ? [...new Set([...current, permission])]
      : current.filter((p) => p !== permission)
    setDraft((d) => {
      const copy = { ...d }
      if (sameSet(next, role.permissions)) delete copy[role.key]
      else copy[role.key] = next
      return copy
    })
    setSavedAt(null)
  }

  // Same order as the cards: receptionist, radiology technician, doctor, admin.
  const changedRoles = CARD_ORDER.flatMap(
    (key) => roles?.filter((r) => r.key === key && draft[key]) ?? [],
  )
  const confirm = () => {
    setError(null)
    save.mutate(draft, {
      onSuccess: () => {
        setConfirming(false)
        setDraft({})
        setSavedAt(`${formatTime(new Date().toISOString())}${me ? ` by ${me.name}` : ''}`)
        toast({
          type: 'success',
          title: 'Permissions updated',
          message: 'Changes apply at each user’s next sign-in.',
        })
      },
      onError: (e) => {
        setConfirming(false)
        setError(
          e instanceof ApiError && e.status === 409
            ? e.message
            : 'Nothing was saved. Check your connection and try again.',
        )
      },
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        title="Roles & Permissions"
        subtitle={
          tab === 'roles'
            ? 'Roles define what each staff member can see and do.'
            : 'Choose what each role can see and do. Locked items protect clinical safety.'
        }
      />
      <PageBanners
        failed={failed}
        lastUpdatedAt={query.dataUpdatedAt}
        errorTitle="Could not load roles"
        onRetry={retry}
      />
      {error && (
        <Alert
          type="error"
          prominent
          title="Could not save the permissions"
          actionLabel="Retry"
          onAction={() => setConfirming(true)}
          onDismiss={() => setError(null)}
        >
          {error}
        </Alert>
      )}
      <Tabs items={tabs} value={tab} onChange={setTab} />

      {roles ? (
        tab === 'roles' ? (
          <RoleCards
            roles={roles}
            onViewPermissions={() => setTab('permissions')}
            onViewStaff={(role: Role) => navigate(`${adminPaths.users}?role=${role}`)}
          />
        ) : (
          <>
            <PermissionMatrix roles={roles} draft={draft} onToggle={onToggle} />
            <div className="flex items-center justify-between gap-6 rounded-xl border border-gray-100 bg-gray-25 px-6 py-4">
              <p
                className={
                  changes ? 'text-14-regular text-warning-600' : 'text-14-regular text-gray-500'
                }
              >
                {changes
                  ? `${changes} unsaved change${changes === 1 ? '' : 's'} — applied at each user’s next sign-in`
                  : savedAt
                    ? `Saved at ${savedAt}`
                    : 'No changes'}
              </p>
              <div className="flex gap-3">
                <Button variant="neutral" disabled={!changes} onClick={() => setDraft({})}>
                  Discard
                </Button>
                <Button disabled={!changes} onClick={() => setConfirming(true)}>
                  Save changes
                </Button>
              </div>
            </div>
          </>
        )
      ) : failed ? (
        <EmptyState
          type="error"
          className="mx-auto w-full rounded-xl border border-gray-100 py-12"
          title="Could not load roles"
          description="We could not reach the server. Try again in a moment."
          action={<Button onClick={retry}>Retry</Button>}
        />
      ) : (
        <RoleCardsSkeleton />
      )}

      <Modal
        open={confirming}
        tone="info"
        title="Save permission changes?"
        description={`${affected(changedRoles)} are affected. Changes apply the next time they sign in.`}
        onClose={() => setConfirming(false)}
        actions={
          <>
            <Button variant="neutral" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
            <Button loading={save.isPending} onClick={confirm}>
              Save changes
            </Button>
          </>
        }
      />
    </div>
  )
}
