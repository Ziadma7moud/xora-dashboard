import { Alert, Button, SkeletonRow } from '@/components/ui'
import { useState } from 'react'
import type { Role } from '@/types/domain'
import { CARD_ORDER } from './roleOrder'
import type { RoleInfo } from '@/types/models'

/** Capability tags on the role cards (Figma 4049:26846); they are UI copy, not contract data. */
const TAGS: Record<Role, string[]> = {
  receptionist: ['Register patients', 'Create ER visits', 'View queue'],
  radiographer: ['Verify patient', 'Upload X-rays', 'Track AI status'],
  doctor: ['Review cases', 'Diagnosis', 'Reports & prescriptions'],
  admin: ['Manage staff', 'Permissions', 'Settings'],
}

type Props = {
  roles: RoleInfo[]
  onViewPermissions: () => void
  onViewStaff: (role: Role) => void
}

export function RoleCards({ roles, onViewPermissions, onViewStaff }: Props) {
  const [noteOpen, setNoteOpen] = useState(true)
  const sorted = CARD_ORDER.map((key) => roles.find((r) => r.key === key)).filter(
    (r): r is RoleInfo => !!r,
  )
  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        {sorted.map((role) => (
          <section
            key={role.key}
            className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-gray-25 p-6"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-20-medium text-gray-800">{role.name}</h2>
              <span className="rounded-full bg-gray-50 px-2 py-0.5 text-12-medium text-gray-600">
                {role.staffCount} staff
              </span>
            </div>
            <p className="text-14-regular text-gray-500">{role.description}</p>
            <ul className="flex flex-wrap gap-2">
              {TAGS[role.key].map((tag) => (
                <li
                  key={tag}
                  className="rounded-full bg-primary-25 px-2 py-0.5 text-12-medium text-primary-600"
                >
                  {tag}
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-3">
              <Button variant="neutral" onClick={onViewPermissions}>
                View permissions
              </Button>
              <Button variant="text" onClick={() => onViewStaff(role.key)}>
                View staff
              </Button>
            </div>
          </section>
        ))}
      </div>
      {noteOpen && (
        <Alert
          type="info"
          title="Roles are fixed for clinical safety"
          onDismiss={() => setNoteOpen(false)}
        >
          You can adjust optional permissions inside a role. Core clinical permissions are locked.
        </Alert>
      )}
    </>
  )
}

/** Four placeholder cards while roles load (Figma 4237:40523). */
export function RoleCardsSkeleton() {
  return (
    <div role="status" className="grid grid-cols-2 gap-4">
      <span className="sr-only">Loading roles…</span>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex flex-col rounded-xl border border-gray-100 bg-gray-25 p-6">
          <SkeletonRow flush />
          <SkeletonRow flush />
        </div>
      ))}
    </div>
  )
}
