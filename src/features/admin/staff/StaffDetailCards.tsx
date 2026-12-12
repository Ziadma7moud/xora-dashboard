import { CircleCheck } from 'lucide-react'
import { Button, InfoField } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/dates'
import { formatPhone } from '@/lib/patientRecord'
import type { User } from '@/types/models'
import { departmentName, lastActiveText, roleLabel } from '../shared/adminText'
import { ROLE_SUMMARY } from '../shared/permissions'

const card = 'flex flex-col rounded-xl border border-gray-100 bg-gray-25 p-6'

/** "Account details" (Figma 4048:25178): the fields the contract gives for a staff account. */
export function AccountDetailsCard({ user }: { user: User }) {
  const fields: [string, string][] = [
    ['Staff ID', user.staffId ?? '—'],
    ['Role', roleLabel(user.role)],
    ['Department', departmentName(user)],
    ['Shift', user.shift || '—'],
    ['Joined', formatDate(user.createdAt)],
    ['Last sign-in', lastActiveText(user.lastActiveAt)],
    ['Phone', formatPhone(user.phone) || '—'],
  ]
  return (
    <section className={cn(card, 'gap-4')}>
      <h2 className="text-18-semibold text-gray-800">Account details</h2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
        {fields.map(([label, value]) => (
          <InfoField key={label} label={label} value={value} />
        ))}
      </dl>
    </section>
  )
}

/** "Permissions from role: Doctor" (Figma 4048:25180): ticks for what the member may do. */
export function RolePermissionsCard({ user, onManage }: { user: User; onManage: () => void }) {
  const held = new Set(user.permissions)
  return (
    <section className={cn(card, 'gap-2.5')}>
      <h2 className="text-18-semibold text-gray-800">
        Permissions from role: {roleLabel(user.role)}
      </h2>
      <ul className="flex flex-col gap-2.5">
        {ROLE_SUMMARY.map((row) => {
          const on = held.has(row.permission)
          return (
            <li
              key={row.label}
              className={cn(
                'flex items-center gap-2 text-14-regular',
                on ? 'text-gray-700' : 'text-gray-400',
              )}
            >
              <CircleCheck
                className={cn('size-5 shrink-0', on ? 'text-green-500' : 'text-gray-200')}
                aria-hidden
              />
              {row.label}
              <span className="sr-only">{on ? ' (allowed)' : ' (not allowed)'}</span>
            </li>
          )
        })}
      </ul>
      <Button variant="text" className="w-full" onClick={onManage}>
        Manage role permissions
      </Button>
    </section>
  )
}
