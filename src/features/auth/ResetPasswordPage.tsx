import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { ApiError, resetPassword } from '@/api'
import { Alert, Button, TextInput } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { AuthSubmitButton } from './AuthActions'
import { validateOnBlockedEnter } from './validateOnBlockedEnter'
import { AuthBannerSlot, AuthCard, AuthHeading, AuthLayout } from './AuthLayout'
import { PasswordRequirements } from './PasswordRequirements'
import { meetsPasswordRules } from './passwordRules'

const schema = z
  .object({
    password: z
      .string()
      .refine(meetsPasswordRules, 'This password does not meet the requirements.'),
    confirm: z.string().min(1, 'This field is required.'),
  })
  .refine((v) => !v.confirm || v.confirm === v.password, {
    message: 'Passwords do not match.',
    path: ['confirm'],
  })
type FormValues = z.infer<typeof schema>

/** Figma "Reset password" (2155:6762) and its states; success = "Password updated" (2156:7509). */
export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [saveFailed, setSaveFailed] = useState(false)
  const { register, handleSubmit, formState, control, trigger } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { password: '', confirm: '' },
  })
  const mutation = useMutation({ mutationFn: resetPassword, onError: () => setSaveFailed(true) })

  const submit = handleSubmit(({ password }) => {
    setSaveFailed(false)
    mutation.mutate({ token, password })
  })

  useDemoKeys({
    E: () => void trigger(),
    F: () => useDemoStore.getState().armFailure(),
  })

  const [password, confirm] = useWatch({ control, name: ['password', 'confirm'] })

  if (mutation.isSuccess) return <PasswordUpdated />

  const { errors, touchedFields, isSubmitted } = formState
  const saving = mutation.isPending
  const passwordOk = meetsPasswordRules(password)
  const confirmOk = confirm !== '' && confirm === password
  // Green "valid" markers only while editing; the Saving / Save failed frames show plain fields.
  const showValid = !isSubmitted

  // The back-end refuses the password that is already in use: retrying cannot help.
  const unchanged =
    mutation.error instanceof ApiError && mutation.error.fields?.newPassword === 'is unchanged'

  const alert = saveFailed ? (
    <Alert
      type="error"
      title={unchanged ? 'Password not changed' : 'Could not save'}
      actionLabel={unchanged ? undefined : 'Retry'}
      prominent
      onAction={() => void submit()}
      onDismiss={() => setSaveFailed(false)}
    >
      {unchanged
        ? 'Choose a different password from your current one.'
        : 'Check your connection and try again.'}
    </Alert>
  ) : null

  return (
    <AuthLayout>
      <AuthCard layout="reset-form">
        <AuthHeading title="Create a new password">
          <p className="text-20-regular text-gray-500">
            Choose a new password for your Xora account.
          </p>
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
              valid={
                showValid && touchedFields.password && passwordOk
                  ? 'Meets the requirements.'
                  : undefined
              }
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
              valid={showValid && passwordOk && confirmOk ? 'Passwords match.' : undefined}
              {...register('confirm')}
            />
            <PasswordRequirements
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
              Reset password
            </AuthSubmitButton>
          </div>
        </form>
      </AuthCard>
    </AuthLayout>
  )
}

function PasswordUpdated() {
  const navigate = useNavigate()
  return (
    <AuthLayout>
      <AuthCard layout="result">
        <div
          className="mx-auto flex w-[374px] max-w-full flex-col items-center gap-4 text-center"
          role="status"
        >
          <span className="flex size-14 items-center justify-center rounded-full bg-green-50">
            <CircleCheck className="size-7 text-green-600" aria-hidden />
          </span>
          <h1 className="text-32-semibold text-gray-800">Password updated</h1>
          <p className="text-16-regular text-gray-500">
            You can now log in with your new password.
          </p>
        </div>
        <Button
          size="lg"
          className="mt-12 w-full"
          onClick={() => navigate('/login', { replace: true })}
        >
          Back to login
        </Button>
      </AuthCard>
    </AuthLayout>
  )
}
