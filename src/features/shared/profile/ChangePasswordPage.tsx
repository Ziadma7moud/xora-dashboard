import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { z } from 'zod'
import { ApiError, changePassword, queryKeys, WRONG_CURRENT_PASSWORD } from '@/api'
import { Alert, Button, Modal, PageTitle, TextInput } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { changePasswordRules } from './changePasswordRules'
import { PasswordChecklist } from './PasswordChecklist'
import { ProfileCard } from './ProfileCard'
import { useCurrentUser } from './useCurrentUser'

const schema = z
  .object({
    current: z.string().min(1, 'This field is required.'),
    next: z.string(),
    confirm: z.string(),
  })
  .superRefine((v, ctx) => {
    // The requirements card shows which rule failed; the field itself carries no message (Figma 4027:8377).
    if (!changePasswordRules(v.current).every((r) => r.test(v.next))) {
      ctx.addIssue({
        code: 'custom',
        path: ['next'],
        message: 'This password does not meet the requirements.',
      })
    }
    if (v.confirm !== v.next)
      ctx.addIssue({ code: 'custom', path: ['confirm'], message: 'Passwords do not match.' })
  })
type FormValues = z.infer<typeof schema>

/**
 * Change password (Figma 4027:8108; Filled 4027:8241, Validation errors 4027:8377, Updating 4027:8525,
 * Success 4027:8663, Update failed 4230:38543).
 */
export function ChangePasswordPage() {
  const { userId } = useCurrentUser()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [banner, setBanner] = useState<'invalid' | 'failed' | null>(null)
  const { register, handleSubmit, control, formState, setError, trigger, reset } =
    useForm<FormValues>({
      resolver: zodResolver(schema),
      defaultValues: { current: '', next: '', confirm: '' },
    })
  const [current, next, confirm] = useWatch({ control, name: ['current', 'next', 'confirm'] })
  const { errors } = formState

  const mutation = useMutation({
    mutationFn: (v: FormValues) =>
      changePassword(userId, { currentPassword: v.current, newPassword: v.next }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.me(userId) }),
    onError: (error) => {
      if (error instanceof ApiError && error.message === WRONG_CURRENT_PASSWORD) {
        setError('current', { message: WRONG_CURRENT_PASSWORD })
        setBanner('invalid')
      } else {
        setBanner('failed')
      }
    },
  })

  const submit = handleSubmit(
    (values) => {
      setBanner(null)
      mutation.mutate(values)
    },
    () => setBanner('invalid'),
  )

  useDemoKeys({
    E: () => void trigger().then((ok) => setBanner(ok ? null : 'invalid')),
    F: () => useDemoStore.getState().armFailure(),
  })

  const updating = mutation.isPending
  const backToProfile = () => navigate('..', { relative: 'path' })
  const confirmMatches = confirm !== '' && confirm === next && !errors.confirm

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        title="Change password"
        subtitle="Use a strong password that you do not use for any other account."
      />

      {banner === 'invalid' && (
        <Alert type="error" title="Password not changed" onDismiss={() => setBanner(null)}>
          Fix the highlighted fields and try again.
        </Alert>
      )}
      {banner === 'failed' && (
        <Alert
          type="error"
          title="Could not update your password"
          actionLabel="Retry"
          onAction={() => void submit()}
          onDismiss={() => setBanner(null)}
        >
          Your password was not changed, and the details you entered are still here. Check your
          connection and try again.
        </Alert>
      )}

      <div className="grid grid-cols-[minmax(0,640fr)_minmax(0,428fr)] items-start gap-4">
        <ProfileCard title="Update your password">
          <form noValidate onSubmit={submit} className="flex flex-col gap-4">
            <TextInput
              label="Current password *"
              type="password"
              autoComplete="current-password"
              placeholder="Enter current password"
              reserveMessage
              error={errors.current?.message}
              {...register('current', { deps: ['next'] })}
            />
            <TextInput
              label="New password *"
              type="password"
              autoComplete="new-password"
              placeholder="Enter new password"
              reserveMessage
              {...register('next', { deps: ['confirm'] })}
            />
            <TextInput
              label="Confirm new password *"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter new password"
              reserveMessage
              error={errors.confirm?.message}
              valid={confirmMatches ? 'Passwords match.' : undefined}
              {...register('confirm')}
            />
            <div className="flex justify-end gap-3">
              <Button variant="neutral" disabled={updating} onClick={backToProfile}>
                Cancel
              </Button>
              <Button type="submit" loading={updating} disabled={!current || !next || !confirm}>
                {updating ? 'Updating' : 'Update password'}
              </Button>
            </div>
          </form>
        </ProfileCard>
        <PasswordChecklist password={next} current={current} />
      </div>

      <Modal
        open={mutation.isSuccess}
        tone="success"
        title="Password updated"
        description="Use your new password the next time you sign in. Other sessions were signed out."
        onClose={() => {
          mutation.reset()
          reset()
        }}
        actions={<Button onClick={backToProfile}>Back to My Profile</Button>}
      />
    </div>
  )
}
