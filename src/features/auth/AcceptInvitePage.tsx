import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { CircleAlert } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { acceptInvite, ApiError } from '@/api'
import { Alert, Button, TextInput } from '@/components/ui'
import { useAuthStore } from '@/store/authStore'
import { AuthSubmitButton } from './AuthActions'
import { AuthBannerSlot, AuthCard, AuthHeading, AuthLayout } from './AuthLayout'
import { PasswordRequirements } from './PasswordRequirements'
import { invitePasswordRules } from './passwordRules'
import { validateOnBlockedEnter } from './validateOnBlockedEnter'

const meetsRules = (password: string) => invitePasswordRules.every((r) => r.test(password))

const schema = z
  .object({
    password: z.string().refine(meetsRules, 'This password does not meet the requirements.'),
    confirm: z.string().min(1, 'This field is required.'),
  })
  .refine((v) => !v.confirm || v.confirm === v.password, {
    message: 'Passwords do not match.',
    path: ['confirm'],
  })
type FormValues = z.infer<typeof schema>

/**
 * `/accept-invite?token=…`: a new staff member sets a password, then logs in. Figma draws no such
 * page, so it follows "Reset password".
 */
export function AcceptInvitePage() {
  const navigate = useNavigate()
  const signOut = useAuthStore((s) => s.signOut)
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const { register, handleSubmit, formState, control, trigger } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { password: '', confirm: '' },
  })
  const mutation = useMutation({
    mutationFn: acceptInvite,
    onSuccess: () => {
      // Somebody else may be signed in on this computer.
      signOut()
      navigate('/login', { replace: true, state: { passwordSet: true } })
    },
  })
  const submit = handleSubmit(({ password }) => mutation.mutate({ token, password }))
  const [password, confirm] = useWatch({ control, name: ['password', 'confirm'] })

  const refused = mutation.error instanceof ApiError && !!mutation.error.fields?.inviteToken
  if (!token || refused) return <InvalidInvite />

  const { errors, isSubmitted, touchedFields } = formState
  const saving = mutation.isPending
  const passwordOk = meetsRules(password)
  const confirmOk = confirm !== '' && confirm === password

  const alert = mutation.isError ? (
    <Alert
      type="error"
      title="Could not save"
      actionLabel="Retry"
      prominent
      onAction={() => void submit()}
      onDismiss={() => mutation.reset()}
    >
      Check your connection and try again.
    </Alert>
  ) : null

  return (
    <AuthLayout>
      <AuthCard layout="reset-form">
        <AuthHeading title="Create your password">
          <p className="text-20-regular text-gray-500">Set a password to activate your account.</p>
        </AuthHeading>
        <AuthBannerSlot banner={alert} gap={48} />
        <form
          noValidate
          onSubmit={submit}
          onKeyDown={validateOnBlockedEnter(passwordOk && confirmOk, trigger)}
          className="flex flex-col"
        >
          <div className="flex flex-col gap-6">
            <TextInput
              label="New password"
              labelSize={16}
              type="password"
              autoComplete="new-password"
              placeholder="Enter new password"
              disabled={saving}
              error={errors.password?.message}
              {...register('password', { deps: ['confirm'] })}
            />
            <TextInput
              label="Confirm new password"
              labelSize={16}
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter new password"
              disabled={saving}
              error={errors.confirm?.message}
              {...register('confirm')}
            />
            <PasswordRequirements
              rules={invitePasswordRules}
              password={password}
              evaluated={!!touchedFields.password || isSubmitted}
            />
          </div>
          <div className="mt-7">
            <AuthSubmitButton
              loading={saving}
              loadingLabel="Saving..."
              disabled={!passwordOk || !confirmOk}
            >
              Set password
            </AuthSubmitButton>
          </div>
        </form>
      </AuthCard>
    </AuthLayout>
  )
}

function InvalidInvite() {
  const navigate = useNavigate()
  return (
    <AuthLayout>
      <AuthCard layout="result">
        <div className="mx-auto flex w-[374px] max-w-full flex-col items-center gap-4 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-error-50">
            <CircleAlert className="size-7 text-error-500" aria-hidden />
          </span>
          <h1 className="text-32-semibold text-gray-800">Invite link not valid</h1>
          <p className="text-16-regular text-gray-500">
            This invite link is invalid or has expired. Ask your administrator to send a new one.
          </p>
        </div>
        <Button size="lg" className="mt-12 w-full" onClick={() => navigate('/login')}>
          Back to login
        </Button>
      </AuthCard>
    </AuthLayout>
  )
}
