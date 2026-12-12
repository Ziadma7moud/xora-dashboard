import { AccountStatusBadge, Avatar, Button } from '@/components/ui'
import type { User } from '@/types/models'
import { departmentName, roleLabel } from '../shared/adminText'

type Props = {
  user: User
  onDeactivate: () => void
  onEdit: () => void
  onUnlock: () => void
}

/** Name, contact line, status and actions of Staff Details (Figma "Staff header", 4048:25138). */
export function StaffHeaderCard({ user, onDeactivate, onEdit, onUnlock }: Props) {
  return (
    <section className="flex items-center justify-between gap-6 rounded-xl border border-gray-100 bg-gray-25 px-6 py-4">
      <div className="flex min-w-0 items-center gap-4">
        <Avatar name={user.name} size="hero" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="truncate text-24-semibold text-gray-800">{user.name}</h1>
          <div className="flex items-center gap-2">
            <p className="truncate text-14-regular text-gray-500">
              {user.email} · {roleLabel(user.role)} · {departmentName(user)}
            </p>
            <AccountStatusBadge status={user.lock ? 'locked' : user.status} />
          </div>
        </div>
      </div>
      <div className="flex shrink-0 items-start gap-3">
        <Button variant="text" disabled={user.status === 'inactive'} onClick={onDeactivate}>
          Deactivate
        </Button>
        <Button variant="neutral" onClick={onEdit}>
          Edit staff
        </Button>
        {user.lock && <Button onClick={onUnlock}>Unlock account</Button>}
      </div>
    </section>
  )
}
