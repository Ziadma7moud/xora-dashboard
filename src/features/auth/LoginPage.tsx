import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { z } from 'zod'
import { login, queryKeys } from '@/api'
import { Alert, Button, TextInput } from '@/components/ui'
import { dashboardPath } from '@/config/roles'
import { useAuthStore } from '@/store/authStore'

const schema = z.object({
  email: z.string().trim().min(1, 'This field is required.').email('Enter a valid email address.'),
  password: z.string().min(1, 'This field is required.'),
})
type FormValues = z.infer<typeof schema>

/**
 * Functional sign-in so the role shells can be used.
 * TEMPORARY layout — Phase 3 rebuilds this page from Figma "login" (2102:6720) with all its states.
 */
export function LoginPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const signIn = useAuthStore((s) => s.signIn)
  const { register, handleSubmit, formState } = useForm<FormValues>({ resolver: zodResolver(schema) })
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: ({ session, user }) => {
      queryClient.setQueryData(queryKeys.me(user.id), user)
      signIn(session)
      navigate(dashboardPath(session.role), { replace: true })
    },
  })

  return (
    <div className="flex min-h-screen items-center justify-center bg-primary-600 p-6">
      <form
        noValidate
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="flex w-[440px] flex-col gap-6 rounded-xl bg-gray-25 p-8 shadow-cardshadow"
      >
        <div className="flex flex-col gap-1">
          <h1 className="text-28-bold text-primary-800">XORA</h1>
          <p className="text-16-regular text-gray-500">Emergency Department</p>
        </div>
        {mutation.isError && <Alert type="error" title="Could not sign in">{mutation.error.message}</Alert>}
        <TextInput
          label="Email"
          type="email"
          autoComplete="username"
          placeholder="Enter your email"
          error={formState.errors.email?.message}
          {...register('email')}
        />
        <TextInput
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter password"
          error={formState.errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" loading={mutation.isPending}>
          Log in
        </Button>
      </form>
    </div>
  )
}
