import { cn } from '@/lib/cn'
import type { Role } from '@/types/domain'
import type { Permission, RoleInfo } from '@/types/models'
import { MEDICAL_PERMISSIONS, PERMISSION_GROUPS } from '../shared/permissions'
import { MatrixCheckbox } from './MatrixCheckbox'
import type { Draft } from './useRoles'

/** Column order and short names of Figma "Permission matrix" (4050:26959). */
const COLUMNS: { role: Role; title: string }[] = [
  { role: 'receptionist', title: 'Receptionist' },
  { role: 'radiographer', title: 'Radiology Tech' },
  { role: 'doctor', title: 'Doctor' },
  { role: 'admin', title: 'Admin' },
]

/** Current permissions of a role: the draft when it has edits, the saved ones otherwise. */
const permissionsOf = (role: RoleInfo, draft: Draft) => draft[role.key] ?? role.permissions

/**
 * Locked cells follow the contract: `lockedPermissions` stay on, and the admin role can never
 * hold a medical permission (the admin does not see patient data).
 */
const isLocked = (role: RoleInfo, permission: Permission) =>
  role.lockedPermissions.includes(permission) ||
  (role.key === 'admin' && MEDICAL_PERMISSIONS.includes(permission))

type Props = {
  roles: RoleInfo[]
  draft: Draft
  onToggle: (role: RoleInfo, permission: Permission, on: boolean) => void
}

const rowCols = 'grid grid-cols-[minmax(240px,340px)_repeat(4,minmax(0,1fr))] items-center px-3'

export function PermissionMatrix({ roles, draft, onToggle }: Props) {
  const byKey = new Map(roles.map((r) => [r.key, r]))
  return (
    <section
      aria-label="Permission matrix"
      className="flex flex-col rounded-xl border border-gray-100 bg-gray-25 px-6 pt-4 pb-2"
    >
      <div
        role="row"
        className={cn(rowCols, 'rounded-lg bg-primary-25 py-2 text-14-semibold text-primary-600')}
      >
        <p>Permission</p>
        {COLUMNS.map((c) => (
          <p key={c.role} className="text-center">
            {c.title}
          </p>
        ))}
      </div>
      {PERMISSION_GROUPS.map((group) => (
        <div key={group.title} role="rowgroup">
          <p className="px-3 pt-3 pb-1 text-12-semibold text-gray-400">{group.title}</p>
          {group.rows.map((row) => (
            <div key={row.permission} role="row" className={cn(rowCols, 'border-b border-gray-50')}>
              <p className="text-14-medium text-gray-800">{row.label}</p>
              {COLUMNS.map((c) => {
                const role = byKey.get(c.role)
                if (!role) return <span key={c.role} />
                const saved = role.permissions.includes(row.permission)
                const on = permissionsOf(role, draft).includes(row.permission)
                const locked = isLocked(role, row.permission)
                return (
                  <div
                    key={c.role}
                    role="cell"
                    className={cn('flex justify-center py-2.5', on !== saved && 'bg-warning-25')}
                  >
                    <MatrixCheckbox
                      checked={locked ? role.lockedPermissions.includes(row.permission) : on}
                      locked={locked}
                      label={`${row.label}: ${c.title}`}
                      onChange={(next) => onToggle(role, row.permission, next)}
                    />
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      ))}
      <p className="px-3 pt-1 pb-2 text-12-regular text-gray-400">
        Greyed checkboxes are locked by the system and cannot be changed.
      </p>
    </section>
  )
}
