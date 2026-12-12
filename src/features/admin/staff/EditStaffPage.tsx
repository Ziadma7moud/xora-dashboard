import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useBlocker, useNavigate, useParams } from 'react-router'
import { ApiError, getDepartments, queryKeys, updateStaffMember } from '@/api'
import {
  Alert,
  Button,
  EmptyState,
  Modal,
  PageTitle,
  SkeletonList,
  TextInput,
} from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { formatTime } from '@/lib/dates'
import { compactPhone, formatPhone } from '@/lib/patientRecord'
import { toast } from '@/store/toastStore'
import type { User, UserUpdate } from '@/types/models'
import { userPath } from '../shared/adminText'
import { PageBanners } from '../shared/PageBanners'
import { AccountActiveSwitch, DeactivateCard } from './AccountStatusPanel'
import { DeactivateDialog } from './DeactivateDialog'
import { FormCard, FormGrid, RoleAccessFields, StaffIdField } from './StaffFormCards'
import { asRole, editSchema, type EditFormValues } from './staffForm'
import { useRefreshStaff, useSetStatus, useStaffMember } from './useStaffMember'

const valuesOf = (u: User): EditFormValues => ({
  name: u.name,
  phone: formatPhone(u.phone),
  role: u.role,
  departmentId: u.department?.id ?? '',
  shift: u.shift ?? '',
})

/**
 * Admin › Edit staff member (`/admin/users/:userId/edit`). Figma: Default 4049:26158, unsaved
 * 4049:26319, deactivate confirm 4049:26498, saved 4049:26676, status pending 4262:42926, status
 * saved 4262:43089, deactivated 4262:43257. Demo keys: L loading · E load error · F save fails.
 */
export function EditStaffPage() {
  const { userId = '' } = useParams()
  const query = useStaffMember(userId)
  const [forced, setForced] = useState<'loading' | 'error' | null>(null)
  const toggle = (view: 'loading' | 'error') => setForced((v) => (v === view ? null : view))
  useDemoKeys({
    L: () => toggle('loading'),
    E: () => toggle('error'),
    F: () => useDemoStore.getState().armFailure(),
  })
  const failed = forced === 'error' || (query.isError && !query.data)
  const user = forced ? undefined : query.data
  const retry = () => {
    setForced(null)
    void query.refetch()
  }

  return (
    <div className="flex flex-col gap-4">
      <PageBanners
        failed={failed}
        lastUpdatedAt={query.dataUpdatedAt}
        errorTitle="Could not load this account"
        onRetry={retry}
      />
      <PageTitle
        title="Edit staff member"
        subtitle={
          user
            ? `Update details, role and account status for ${user.name}.`
            : 'Update details, role and account status.'
        }
      />
      {user ? (
        <EditStaffForm key={user.id} user={user} />
      ) : failed ? (
        <EmptyState
          type="error"
          className="mx-auto py-18"
          title="Could not load this account"
          description="We could not reach the server. Try again in a moment."
          action={<Button onClick={retry}>Retry</Button>}
        />
      ) : (
        <div className="rounded-xl border border-gray-100 bg-gray-25 p-6">
          <SkeletonList rows={5} label="Loading the account…" />
        </div>
      )}
    </div>
  )
}

function EditStaffForm({ user }: { user: User }) {
  const navigate = useNavigate()
  const refresh = useRefreshStaff()
  const statusMutation = useSetStatus(user.id)
  const departments = useQuery({ queryKey: queryKeys.admin.departments(), queryFn: getDepartments })
  const [active, setActive] = useState(user.status !== 'inactive')
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const form = useForm<EditFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: valuesOf(user),
  })
  const { register, handleSubmit, formState, setValue, control, reset } = form
  const { errors } = formState
  const [role, departmentId, shift] = useWatch({ control, name: ['role', 'departmentId', 'shift'] })

  const wasActive = user.status !== 'inactive'
  const statusChanged = active !== wasActive
  const dirtyCount = Object.keys(formState.dirtyFields).length + (statusChanged ? 1 : 0)
  const dirty = dirtyCount > 0

  const save = useMutation({
    mutationFn: async (v: EditFormValues) => {
      const patch: UserUpdate = {}
      const was = valuesOf(user)
      if (v.name.trim() !== was.name) patch.name = v.name.trim()
      if (compactPhone(v.phone) !== compactPhone(was.phone)) patch.phone = compactPhone(v.phone)
      if (v.role !== was.role) patch.role = asRole(v.role)
      if (v.departmentId !== was.departmentId) patch.departmentId = v.departmentId
      if (v.shift !== was.shift) patch.shift = v.shift
      let result = user
      if (Object.keys(patch).length) result = await updateStaffMember(user.id, patch)
      if (statusChanged) result = await statusMutation.mutateAsync(active ? 'active' : 'inactive')
      return result
    },
    onSuccess: (updated) => {
      refresh(updated)
      reset(valuesOf(updated))
      setActive(updated.status !== 'inactive')
      setSavedAt(formatTime(new Date().toISOString()))
      setError(null)
      toast({
        type: 'success',
        title: 'Changes saved',
        message:
          statusChanged && !active
            ? `${updated.name} is now Inactive.`
            : `${updated.name}’s account was updated.`,
      })
    },
    onError: (e) =>
      setError(
        e instanceof ApiError && e.status === 409
          ? e.message
          : 'Nothing was saved. Check your connection and try again.',
      ),
  })

  const submit = handleSubmit((values) => {
    setError(null)
    save.mutate(values)
  })

  // Leaving with unsaved edits asks first (Figma 4049:26319).
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !save.isPending && currentLocation.pathname !== nextLocation.pathname,
  )
  const set = (field: keyof EditFormValues) => (value: string) =>
    setValue(field, value, { shouldDirty: true, shouldValidate: true })

  const deactivateNow = () =>
    statusMutation.mutate('inactive', {
      onSuccess: (updated) => {
        setConfirming(false)
        setActive(false)
        setSavedAt(formatTime(new Date().toISOString()))
        toast({
          type: 'success',
          title: 'Account deactivated',
          message: `${updated.name} is now Inactive and cannot sign in.`,
        })
      },
      onError: (e) => {
        setConfirming(false)
        setError(e.message)
      },
    })

  const summary = !dirty
    ? savedAt
      ? `Saved at ${savedAt}`
      : 'No changes yet'
    : statusChanged && dirtyCount === 1
      ? `1 unsaved change: account status ${wasActive ? 'Active' : 'Inactive'} → ${active ? 'Active' : 'Inactive'}`
      : `${dirtyCount} unsaved change${dirtyCount === 1 ? '' : 's'}`

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      {error && (
        <Alert
          type="error"
          prominent
          title="Could not save the changes"
          actionLabel="Retry"
          onAction={() => void submit()}
          onDismiss={() => setError(null)}
        >
          {error}
        </Alert>
      )}

      <FormCard title="Personal details">
        <FormGrid>
          <TextInput
            label="Full name *"
            reserveMessage
            error={errors.name?.message}
            {...register('name')}
          />
          <TextInput
            label="Work email *"
            type="email"
            value={user.email}
            readOnly
            helper="Cannot be changed."
          />
          <TextInput
            label="Phone number"
            type="tel"
            placeholder="01X XXXX XXXX"
            reserveMessage
            error={errors.phone?.message}
            {...register('phone')}
          />
          <StaffIdField value={user.staffId ?? '—'} note="Cannot be changed." />
        </FormGrid>
      </FormCard>

      <FormCard title="Role & access">
        <RoleAccessFields
          role={role}
          departmentId={departmentId}
          shift={shift}
          roleError={errors.role?.message}
          departmentError={errors.departmentId?.message}
          departments={departments.data ?? []}
          onRole={set('role')}
          onDepartment={set('departmentId')}
          onShift={set('shift')}
        />
        <AccountActiveSwitch checked={active} changed={statusChanged} onChange={setActive} />
      </FormCard>

      <DeactivateCard inactive={!wasActive} onDeactivate={() => setConfirming(true)} />

      <div className="flex items-center justify-between gap-6 rounded-xl border border-gray-100 bg-gray-25 px-6 py-4">
        <p className={dirty ? 'text-14-regular text-warning-600' : 'text-14-regular text-gray-500'}>
          {save.isPending ? 'Saving your changes...' : summary}
        </p>
        <div className="flex gap-3">
          <Button
            variant="neutral"
            disabled={save.isPending}
            onClick={() => navigate(userPath(user.id))}
          >
            Cancel
          </Button>
          <Button type="submit" loading={save.isPending} disabled={!dirty && !save.isPending}>
            {save.isPending ? 'Saving' : 'Save changes'}
          </Button>
        </div>
      </div>

      <DeactivateDialog
        open={confirming}
        name={user.name}
        busy={statusMutation.isPending}
        onConfirm={deactivateNow}
        onClose={() => setConfirming(false)}
      />
      <Modal
        open={blocker.state === 'blocked'}
        tone="warning"
        title="Leave without saving?"
        description="You have unsaved changes. If you leave now, they will be lost."
        onClose={() => blocker.reset?.()}
        actions={
          <>
            <Button variant="neutral" onClick={() => blocker.reset?.()}>
              Keep editing
            </Button>
            <Button variant="destructive" onClick={() => blocker.proceed?.()}>
              Discard changes
            </Button>
          </>
        }
      />
    </form>
  )
}
