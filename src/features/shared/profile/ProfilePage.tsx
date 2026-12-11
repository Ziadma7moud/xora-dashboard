import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { AccountStatusBadge, Avatar, Button, InfoField, PageTitle } from '@/components/ui'
import { roles } from '@/config/roles'
import { useShell } from '@/layouts/shellContext'
import { browserName } from '@/lib/browser'
import { formatDate, formatDayTime, formatDayTimeInline } from '@/lib/dates'
import { formatPhone } from '@/lib/patientRecord'
import { useAuthStore } from '@/store/authStore'
import { ProfileCard, ProfileLoadState, TwoColumns } from './ProfileCard'
import { useCurrentUser } from './useCurrentUser'

/** My Profile (Figma 4026:7619; "Saved" toast 4026:8143 is shown after Edit profile). */
export function ProfilePage() {
  const { data: user, error, refetch } = useCurrentUser()
  const { openLogout } = useShell()
  const navigate = useNavigate()
  const startedAt = useAuthStore((s) => s.session?.startedAt)

  const title = (
    <PageTitle
      title="My Profile"
      subtitle="Your personal and work information."
      actions={
        <>
          <Button variant="neutral" onClick={() => navigate('password')}>
            Change password
          </Button>
          <Button onClick={() => navigate('edit')}>Edit profile</Button>
        </>
      }
    />
  )

  if (!user) {
    return (
      <div className="flex flex-col gap-4">
        {title}
        <ProfileLoadState error={error} onRetry={() => void refetch()} />
      </div>
    )
  }

  const { jobTitle } = roles[user.role]
  const department = user.department?.name ?? '—'
  return (
    <div className="flex flex-col gap-4">
      {title}

      <section className="flex items-center justify-between gap-6 rounded-xl border border-gray-100 bg-gray-25 p-6">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={user.name} size="xl" />
          <div className="flex min-w-0 flex-col items-start gap-1">
            <p className="text-24-semibold text-gray-800">{user.name}</p>
            <p className="text-14-regular text-gray-500">
              {jobTitle} · {department}
            </p>
            <AccountStatusBadge status={user.status} />
          </div>
        </div>
        <div className="flex shrink-0 gap-10">
          <InfoField label="Staff ID" value={user.staffId ?? '—'} />
          <InfoField
            label="Last login"
            value={user.lastActiveAt ? formatDayTime(user.lastActiveAt) : '—'}
          />
        </div>
      </section>

      <TwoColumns>
        <ProfileCard title="Personal information">
          <FieldGrid
            fields={[
              ['Full name', user.name],
              ['Email', user.email],
              ['Phone number', formatPhone(user.phone) || '—'],
              ['Preferred language', 'English'],
            ]}
          />
        </ProfileCard>
        <ProfileCard title="Work information">
          <FieldGrid
            fields={[
              ['Role', jobTitle],
              ['Department', department],
              ['Shift', user.shift ?? '—'],
              ['Joined', formatDate(user.createdAt)],
            ]}
          />
          <p className="text-12-regular text-gray-400">
            Role, department and shift are managed by the system administrator.
          </p>
        </ProfileCard>
      </TwoColumns>

      <ProfileCard title="Security" gap={1}>
        <SecurityRow
          title="Password"
          detail={`Last changed ${user.passwordChangedAt ? formatDate(user.passwordChangedAt) : '—'}`}
        >
          <Button variant="neutral" onClick={() => navigate('password')}>
            Change password
          </Button>
        </SecurityRow>
        <SecurityRow
          title="Current session"
          detail={`${browserName()}${startedAt ? ` · Started ${formatDayTimeInline(startedAt)}` : ''}`}
        >
          <Button variant="text" onClick={openLogout}>
            Log out
          </Button>
        </SecurityRow>
      </ProfileCard>
    </div>
  )
}

/** 2 × 2 grid of Info Fields. */
function FieldGrid({ fields }: { fields: [string, string][] }) {
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-5">
      {fields.map(([label, value]) => (
        <InfoField key={label} label={label} value={value} className="min-w-0 break-words" />
      ))}
    </div>
  )
}

function SecurityRow({
  title,
  detail,
  children,
}: {
  title: string
  detail: string
  children: ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-gray-50 py-3">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-16-semibold text-gray-800">{title}</p>
        <p className="text-14-regular text-gray-500">{detail}</p>
      </div>
      {children}
    </div>
  )
}
