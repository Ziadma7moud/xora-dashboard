import type { ReactNode } from 'react'
import { Checkbox, Select, TextInput } from '@/components/ui'
import { roles } from '@/config/roles'
import { cn } from '@/lib/cn'
import type { Department } from '@/types/models'
import { ROLE_ORDER } from '../shared/adminText'
import { SHIFTS } from './staffForm'

/** A white form section with an 18/semibold title (Figma "Personal details" / "Role & access"). */
export function FormCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-gray-100 bg-gray-25 p-6">
      <h2 className="text-18-semibold text-gray-800">{title}</h2>
      {children}
    </section>
  )
}

export const FormGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-2 items-start gap-x-6 gap-y-4">{children}</div>
)

type RoleAccessProps = {
  role: string
  departmentId: string
  shift: string
  roleError?: string
  departmentError?: string
  departments: Department[]
  onRole: (value: string) => void
  onDepartment: (value: string) => void
  onShift: (value: string) => void
  /** The create form's "Invite" box; the edit form shows the account switch below instead. */
  invite?: boolean
}

/** Role, Department, Shift (and the invite note when adding): Figma "Role & access". */
export function RoleAccessFields(p: RoleAccessProps) {
  const shifts = p.shift && !SHIFTS.includes(p.shift) ? [p.shift, ...SHIFTS] : SHIFTS
  return (
    <FormGrid>
      <Select
        label="Role *"
        placeholder="Select a role"
        value={p.role}
        error={p.roleError}
        onChange={p.onRole}
        options={ROLE_ORDER.map((r) => ({ value: r, label: roles[r].label }))}
      />
      <Select
        label="Department *"
        placeholder="Select a department"
        value={p.departmentId}
        error={p.departmentError}
        onChange={p.onDepartment}
        options={p.departments.map((d) => ({ value: d.id, label: d.name }))}
      />
      <Select
        label="Shift"
        placeholder="Select a shift"
        value={p.shift}
        onChange={p.onShift}
        options={shifts.map((s) => ({ value: s, label: s }))}
      />
      {p.invite && (
        <div className="flex flex-col gap-1.5">
          <p className="text-14-medium text-gray-700">Invite</p>
          <Checkbox label="Send invite email now" checked disabled readOnly />
          <p className={cn('text-12-regular text-gray-500')}>
            Permissions come from the selected role.
          </p>
        </div>
      )}
    </FormGrid>
  )
}

/** Read-only Staff ID box with its note ("Generated automatically." / "Cannot be changed."). */
export function StaffIdField({ value, note }: { value: string; note: string }) {
  return <TextInput label="Staff ID" value={value} readOnly helper={note} />
}
