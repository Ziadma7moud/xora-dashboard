import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import {
  ApiError,
  createStaffMember,
  getDepartments,
  getStaffPage,
  queryKeys,
  type StaffListParams,
} from '@/api'
import { Alert, Button, Modal, PageTitle, TextInput } from '@/components/ui'
import { roles } from '@/config/roles'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { compactPhone } from '@/lib/patientRecord'
import type { User } from '@/types/models'
import { adminPaths, userPath } from '../shared/adminText'
import { FormCard, FormGrid, RoleAccessFields, StaffIdField } from './StaffFormCards'
import { asRole, fieldCount, staffSchema, type StaffFormValues } from './staffForm'

type Banner = 'invalid' | 'duplicate' | null
const EMPTY: StaffFormValues = {
  name: '',
  email: '',
  phone: '',
  role: '',
  departmentId: '',
  shift: '',
}

/**
 * Admin › Add staff member (`/admin/users/new`). Figma: empty 4048:25226, filled 4048:25391,
 * validation 4048:25556, duplicate email 4048:25739, saving 4048:25917, success 4048:26084,
 * save failed 4048:26264. Demo keys: E validation · F next save fails.
 */
export function AddStaffPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [banner, setBanner] = useState<Banner>(null)
  const [created, setCreated] = useState<User | null>(null)
  const [failed, setFailed] = useState(false)
  const departments = useQuery({ queryKey: queryKeys.admin.departments(), queryFn: getDepartments })
  const form = useForm<StaffFormValues>({
    resolver: zodResolver(staffSchema),
    defaultValues: EMPTY,
  })
  const { register, handleSubmit, formState, setValue, control, setError, trigger } = form
  const { errors } = formState
  const [role, departmentId, shift, email] = useWatch({
    control,
    name: ['role', 'departmentId', 'shift', 'email'],
  })
  const errorCount = Object.keys(errors).length

  // The account that already uses the email, for "View account".
  const existing = useQuery({
    queryKey: queryKeys.admin.staffList({ search: email.trim(), limit: 5 } as StaffListParams),
    queryFn: () => getStaffPage({ search: email.trim(), limit: 5 }),
    enabled: banner === 'duplicate',
  })
  const owner = existing.data?.items.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
  )

  const mutation = useMutation({
    mutationFn: (v: StaffFormValues) =>
      createStaffMember({
        name: v.name.trim(),
        email: v.email.trim(),
        role: asRole(v.role),
        departmentId: v.departmentId,
        ...(v.phone.trim() && { phone: compactPhone(v.phone) }),
        ...(v.shift && { shift: v.shift }),
      }),
    onSuccess: (user) => {
      void queryClient.invalidateQueries({ queryKey: ['admin'] })
      setCreated(user)
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        setError('email', { message: 'An account with this email already exists.' })
        setBanner('duplicate')
      } else if (error instanceof ApiError && error.status === 400 && error.fields) {
        for (const field of Object.keys(error.fields)) {
          if (field in EMPTY)
            setError(field as keyof StaffFormValues, { message: 'Check this field.' })
        }
        setBanner('invalid')
      } else {
        setFailed(true)
      }
    },
  })

  const submit = handleSubmit(
    (values) => {
      setBanner(null)
      setFailed(false)
      mutation.mutate(values)
    },
    () => setBanner('invalid'),
  )

  useDemoKeys({
    E: () => void trigger().then((ok) => setBanner(ok ? null : 'invalid')),
    F: () => useDemoStore.getState().armFailure(),
  })

  const saving = mutation.isPending
  const set = (field: keyof StaffFormValues) => (value: string) =>
    setValue(field, value, { shouldDirty: true, shouldValidate: formState.isSubmitted })

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        title="Add staff member"
        subtitle="The new member receives an email invite to set their own password."
      />

      {banner === 'invalid' && errorCount > 0 && (
        <Alert
          type="error"
          prominent
          title={fieldCount(errorCount)}
          onDismiss={() => setBanner(null)}
        >
          Check the highlighted fields below.
        </Alert>
      )}
      {banner === 'duplicate' && (
        <Alert
          type="error"
          prominent
          title="This email is already in use"
          actionLabel={owner ? 'View account' : undefined}
          onAction={owner ? () => navigate(userPath(owner.id)) : undefined}
          onDismiss={() => setBanner(null)}
        >
          {email.trim()} belongs to an existing account
          {owner
            ? ` (${owner.status === 'invited' ? 'Pending invite' : owner.status === 'inactive' ? 'Inactive' : 'Active'})`
            : ''}
          .
        </Alert>
      )}

      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <FormCard title="Personal details">
          <FormGrid>
            <TextInput
              label="Full name *"
              placeholder="Enter full name"
              autoComplete="off"
              reserveMessage
              error={errors.name?.message}
              {...register('name')}
            />
            <TextInput
              label="Work email *"
              type="email"
              placeholder="name@xora-hospital.eg"
              autoComplete="off"
              reserveMessage
              error={errors.email?.message}
              {...register('email')}
            />
            <TextInput
              label="Phone number"
              type="tel"
              placeholder="01X XXXX XXXX"
              autoComplete="off"
              reserveMessage
              error={errors.phone?.message}
              {...register('phone')}
            />
            <StaffIdField value="Assigned on save" note="Generated automatically." />
          </FormGrid>
        </FormCard>

        <FormCard title="Role & access">
          <RoleAccessFields
            invite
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
        </FormCard>

        <div className="flex items-center justify-between gap-6 rounded-xl border border-gray-100 bg-gray-25 px-6 py-4">
          <p className="text-14-regular text-gray-500">
            {saving ? 'Creating the account...' : 'Fields marked * are required.'}
          </p>
          <div className="flex gap-3">
            <Button variant="neutral" disabled={saving} onClick={() => navigate(adminPaths.users)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving} disabled={!formState.isDirty && !saving}>
              {saving ? 'Creating' : 'Create account'}
            </Button>
          </div>
        </div>
      </form>

      <Modal
        open={!!created}
        tone="success"
        title="Account created"
        description={
          created &&
          `${created.name} was added as a ${roles[created.role].label}. An invite was sent to ${created.email}.`
        }
        onClose={() => navigate(adminPaths.users)}
        actions={
          <Button onClick={() => navigate(adminPaths.users)}>Back to User Management</Button>
        }
      />
      <Modal
        open={failed}
        tone="failure"
        title="Could not create the account"
        description="Nothing was saved. Check your connection and try again."
        onClose={() => setFailed(false)}
        actions={
          <>
            <Button variant="neutral" onClick={() => setFailed(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setFailed(false)
                void submit()
              }}
            >
              Retry
            </Button>
          </>
        }
      />
    </div>
  )
}
