import type { AccountStatus } from '@/types/domain'
import { AccountStatusBadge } from './AccountStatusBadge'
import { Button } from './Button'
import { ActionCell, Cell, CellText, RowShell, TwoLine } from './TableRowParts'

type StaffRowProps = {
  name: string
  email: string
  role: string
  department: string
  status: AccountStatus
  /** e.g. "Today, 09:12" */
  lastActive: string
  onView?: () => void
  className?: string
}

/** Admin — User Management table row (Figma "Staff Row"). */
export function StaffRow(p: StaffRowProps) {
  return (
    <RowShell onClick={p.onView} className={p.className}>
      <Cell className="w-[260px]">
        <TwoLine primary={p.name} secondary={p.email} />
      </Cell>
      <Cell className="w-[170px]">
        <CellText>{p.role}</CellText>
      </Cell>
      <Cell className="w-[170px]">
        <CellText>{p.department}</CellText>
      </Cell>
      <Cell className="w-[130px]">
        <AccountStatusBadge status={p.status} />
      </Cell>
      <Cell className="w-[120px]">
        <CellText muted>{p.lastActive}</CellText>
      </Cell>
      <ActionCell>
        <Button variant="neutral" onClick={p.onView}>
          View
        </Button>
      </ActionCell>
    </RowShell>
  )
}
