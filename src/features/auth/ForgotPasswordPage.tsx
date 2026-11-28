import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { z } from 'zod'
import { requestPasswordReset } from '@/api'
import { Alert, Button, TextInput } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { AuthSubmitButton, AuthTextAction } from './AuthActions'
import { validateOnBlockedEnter } from './validateOnBlockedEnter'
import { AuthBannerSlot, AuthCard, AuthHeading, AuthLayout } from './AuthLayout'

const schema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'This field is required.')
    .email('Enter a valid email address, for example name@hospital.com.'),
})
type FormValues = z.infer<typeof schema>

/** Figma "Forgot password" (2155:6589) and its states; result = "check email" (2155:6684). */
export function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const { register, handleSubmit, formState, control, trigger, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { email: '' },
  })
  const mutation = useMutation({
    mutationFn: requestPasswordReset,
    onSuccess: (_data, { email }) => setSentTo(email),
    onError: () => setFailed(true),
  })

  const submit = handleSubmit((values) => {
    setFailed(false)
    mutation.mutate(values)
  })

  const email = useWatch({ control, name: 'email' })

  useDemoKeys({
    E: () => void trigger(),
    F: () => useDemoStore.getState().armFailure(),
  })

  if (sentTo) {
    return (
      <CheckEmail
        email={sentTo}
        onUseDifferentEmail={() => {
          reset({ email: '' })
          mutation.reset()
          setSentTo(null)
        }}
      />
    )
  }

  const sending = mutation.isPending
  const canSubmit = schema.safeParse({ email }).success

  const alert = failed ? (
    <Alert
      type="error"
      title="Could not send reset instructions"
      actionLabel="Retry"
      prominent
      onAction={() => void submit()}
      onDismiss={() => setFailed(false)}
    >
      Check your connection and try again.
    </Alert>
  ) : null

  return (
    <AuthLayout>
      <AuthCard>
        <AuthHeading title="Forgot your password?">
          <p className="text-16-regular text-gray-500">
            Enter the email registered to your account. If an account exists, we will send password
            reset instructions.
          </p>
        </AuthHeading>
        <AuthBannerSlot banner={alert} gap={24} />
        <form
          noValidate
          onSubmit={submit}
          onKeyDown={validateOnBlockedEnter(canSubmit, trigger)}
          className="flex flex-col gap-6"
        >
          <TextInput
            label="Registered email"
            labelSize={16}
            type="email"
            autoComplete="email"
            placeholder="name@hospital.com"
            disabled={sending}
            error={formState.errors.email?.message}
            {...register('email')}
          />
          <AuthSubmitButton loading={sending} loadingLabel="Sending..." disabled={!canSubmit}>
            Send reset instructions
          </AuthSubmitButton>
          <AuthTextAction to="/login">Back to log in</AuthTextAction>
        </form>
      </AuthCard>
    </AuthLayout>
  )
}

function CheckEmail({
  email,
  onUseDifferentEmail,
}: {
  email: string
  onUseDifferentEmail: () => void
}) {
  const navigate = useNavigate()
  return (
    <AuthLayout>
      <AuthCard>
        <div className="flex flex-col gap-3" role="status">
          <AuthHeading title="Check your email">
            <p className="text-14-regular text-gray-500">
              If an account exists for {email}, password reset instructions are on their way. This
              can take a few minutes.
            </p>
          </AuthHeading>
          <p className="text-12-regular text-gray-500">
            For security, this message is the same whether or not the email is registered.
          </p>
        </div>
        <Button size="lg" className="mt-12 w-full" onClick={() => navigate('/login')}>
          Back to login
        </Button>
        <div className="mt-7">
          <AuthTextAction onClick={onUseDifferentEmail}>Use a different email</AuthTextAction>
        </div>
      </AuthCard>
    </AuthLayout>
  )
}
