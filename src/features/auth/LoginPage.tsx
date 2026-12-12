import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router'
import { z } from 'zod'
import { ApiError, isNetworkError, login, queryKeys } from '@/api'
import { Alert, TextInput } from '@/components/ui'
import { dashboardPath } from '@/config/roles'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { useAuthStore } from '@/store/authStore'
import { AuthSubmitButton } from './AuthActions'
import { validateOnBlockedEnter } from './validateOnBlockedEnter'
import { AuthBannerSlot, AuthCard, AuthHeading, AuthLayout } from './AuthLayout'

const REQUIRED = 'This field is required.'

const schema = z.object({
  email: z.string().trim().min(1, REQUIRED),
  password: z.string().min(1, REQUIRED),
})
type FormValues = z.infer<typeof schema>

type Banner = 'invalid' | 'server' | 'expired' | null

const bannerFor = (error: unknown): Banner => {
  if (isNetworkError(error)) return 'server'
  return error instanceof ApiError && error.fields?.password === 'expired' ? 'expired' : 'invalid'
}

/** Figma "login" (2102:6720) and its states. */
export function LoginPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const signIn = useAuthStore((s) => s.signIn)
  const online = useOnlineStatus()
  const [banner, setBanner] = useState<Banner>(null)
  const [offlineDismissed, setOfflineDismissed] = useState(false)
  const location = useLocation()
  /** Arrived from Accept invite. */
  const [passwordSet, setPasswordSet] = useState(
    () => !!(location.state as { passwordSet?: boolean } | null)?.passwordSet,
  )
  const [wasOnline, setWasOnline] = useState(online)
  if (wasOnline !== online) {
    // Connection changed: show the offline banner again the next time it drops.
    setWasOnline(online)
    setOfflineDismissed(false)
  }

  const { register, handleSubmit, formState, control, trigger } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '' },
  })
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: ({ token, user }) => {
      queryClient.clear()
      queryClient.setQueryData(queryKeys.me(user.id), user)
      signIn({ token, userId: user.id, role: user.role, startedAt: new Date().toISOString() })
      navigate(dashboardPath(user.role), { replace: true })
    },
    onError: (error) => setBanner(bannerFor(error)),
  })

  const submit = handleSubmit((values) => {
    setBanner(null)
    setPasswordSet(false)
    mutation.mutate(values)
  })

  useDemoKeys({
    E: () => void trigger(),
    O: () => useDemoStore.getState().toggleOffline(),
    F: () => useDemoStore.getState().armFailure(),
  })

  const [email, password] = useWatch({ control, name: ['email', 'password'] })
  const submitting = mutation.isPending
  const canSubmit = online && email.trim() !== '' && password !== ''

  let alert = null
  if (!online && !offlineDismissed) {
    alert = (
      <Alert type="warning" title="You are offline" onDismiss={() => setOfflineDismissed(true)}>
        Reconnect to the internet to log in.
      </Alert>
    )
  } else if (banner === 'invalid') {
    alert = (
      <Alert type="error" title="Incorrect email or password" onDismiss={() => setBanner(null)}>
        Check your details and try again. If you cannot remember your password, select &quot;Forgot
        password?&quot;.
      </Alert>
    )
  } else if (banner === 'expired') {
    alert = (
      <Alert type="warning" title="Your password has expired" onDismiss={() => setBanner(null)}>
        Select &quot;Forget password?&quot; to set a new one.
      </Alert>
    )
  } else if (banner === 'server') {
    alert = (
      <Alert
        type="error"
        title="Could not reach the server"
        actionLabel="Retry"
        prominent
        onAction={() => void submit()}
        onDismiss={() => setBanner(null)}
      >
        Check your internet connection and try again.
      </Alert>
    )
  } else if (passwordSet) {
    alert = (
      <Alert type="success" title="Password set" onDismiss={() => setPasswordSet(false)}>
        Log in with your email and new password.
      </Alert>
    )
  }

  return (
    <AuthLayout>
      <AuthCard>
        <AuthHeading title="Welcome Back!" bold>
          <p className="text-20-regular text-gray-800">Sign in to manage emergency care.</p>
        </AuthHeading>
        <AuthBannerSlot banner={alert} gap={48} />
        <form
          noValidate
          onSubmit={submit}
          onKeyDown={validateOnBlockedEnter(canSubmit, trigger)}
          className="flex flex-col gap-6"
        >
          <TextInput
            label="Email"
            labelSize={16}
            type="email"
            autoComplete="username"
            placeholder="Enter your email"
            disabled={submitting}
            error={formState.errors.email?.message}
            {...register('email')}
          />
          <div className="flex flex-col gap-2">
            <TextInput
              label="Password"
              labelSize={16}
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              disabled={submitting}
              error={formState.errors.password?.message}
              {...register('password')}
            />
            <Link
              to="/forgot-password"
              className="self-end px-3 text-14-regular text-primary-600 hover:underline focus-visible:underline"
            >
              Forget password?
            </Link>
          </div>
          <AuthSubmitButton loading={submitting} loadingLabel="Logging in..." disabled={!canSubmit}>
            Log in
          </AuthSubmitButton>
        </form>
      </AuthCard>
    </AuthLayout>
  )
}
