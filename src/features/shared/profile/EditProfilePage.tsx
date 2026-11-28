import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { z } from 'zod'
import { queryKeys, updateProfile } from '@/api'
import { Alert, Button, PageTitle, Select, TextInput } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { formatDate } from '@/lib/dates'
import { toast } from '@/store/toastStore'
import type { Staff } from '@/types/models'
import { FormGrid, ProfileCard, ProfileLoadState } from './ProfileCard'
import { useCurrentUser } from './useCurrentUser'

const schema = z.object({
  name: z.string().trim().min(1, 'This field is required.'),
  email: z
    .string()
    .trim()
    .regex(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      'Enter a valid email address, for example name@xora-hospital.eg.',
    ),
  phone: z
    .string()
    .refine((v) => /^\d{11}$/.test(v.replace(/\s/g, '')), 'Enter an 11-digit mobile number.'),
  language: z.literal('English'),
})
type FormValues = z.infer<typeof schema>

/** "01012345678" → "010 1234 5678" (the format drawn in Figma). */
const formatPhone = (v: string) =>
  v.replace(/\s/g, '').replace(/^(\d{3})(\d{4})(\d{4})$/, '$1 $2 $3')

const languageOptions = [{ value: 'English', label: 'English' }]

/** Edit profile (Figma 4026:7763; Validation errors 4026:7892, Saving 4026:8024, Save failed 4230:38454). */
export function EditProfilePage() {
  const { data: user, error, refetch } = useCurrentUser()
  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        title="Edit profile"
        subtitle="Update your contact details. Fields marked * are required."
      />
      {user ? (
        <EditProfileForm user={user} />
      ) : (
        <ProfileLoadState error={error} onRetry={() => void refetch()} />
      )}
    </div>
  )
}

function EditProfileForm({ user }: { user: Staff }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [banner, setBanner] = useState<'invalid' | 'failed' | null>(null)
  const { register, handleSubmit, control, formState, trigger } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user.name,
      email: user.email,
      phone: user.profile.phone,
      language: user.profile.language,
    },
  })
  const { errors } = formState
  const errorCount = Object.keys(errors).length

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      updateProfile(user.id, { ...values, phone: formatPhone(values.phone) }),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.me(user.id), updated)
      toast({
        type: 'success',
        title: 'Profile updated',
        message: 'Your contact details were saved.',
      })
      navigate('..', { relative: 'path' })
    },
    onError: () => setBanner('failed'),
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

  const saving = mutation.isPending
  const dismiss = () => setBanner(null)

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      {banner === 'invalid' && errorCount > 0 && (
        <Alert
          type="error"
          title={`Fix ${errorCount} field${errorCount === 1 ? '' : 's'} to save your changes`}
          onDismiss={dismiss}
        >
          Check the highlighted fields below.
        </Alert>
      )}
      {banner === 'failed' && (
        <Alert
          type="error"
          title="Could not save your profile"
          actionLabel="Retry"
          onAction={() => void submit()}
          onDismiss={dismiss}
        >
          Nothing was changed, and the details you entered are still here. Check your connection and
          try again.
        </Alert>
      )}

      <ProfileCard title="Personal information">
        <FormGrid>
          <TextInput
            label="Full name *"
            autoComplete="name"
            reserveMessage
            error={errors.name?.message}
            {...register('name')}
          />
          <TextInput
            label="Email *"
            type="email"
            autoComplete="email"
            reserveMessage
            error={errors.email?.message}
            {...register('email')}
          />
          <TextInput
            label="Phone number *"
            type="tel"
            autoComplete="tel"
            reserveMessage
            error={errors.phone?.message}
            {...register('phone')}
          />
          <Controller
            control={control}
            name="language"
            render={({ field }) => (
              <Select
                label="Preferred language"
                options={languageOptions}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                name={field.name}
              />
            )}
          />
        </FormGrid>
      </ProfileCard>

      <ProfileCard title="Work information">
        <FormGrid>
          <TextInput
            label="Role"
            value={user.title}
            readOnly
            helper="Managed by the system administrator."
          />
          <TextInput
            label="Department"
            value={user.profile.department}
            readOnly
            helper="Managed by the system administrator."
          />
        </FormGrid>
      </ProfileCard>

      <div className="flex items-center justify-between gap-6 rounded-xl border border-gray-100 bg-gray-25 px-6 py-4">
        <p className="text-14-regular text-gray-500">
          {saving ? 'Saving your changes...' : `Last updated ${formatDate(user.profile.updatedAt)}`}
        </p>
        <div className="flex gap-3">
          <Button
            variant="neutral"
            disabled={saving}
            onClick={() => navigate('..', { relative: 'path' })}
          >
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {saving ? 'Saving' : 'Save changes'}
          </Button>
        </div>
      </div>
    </form>
  )
}
