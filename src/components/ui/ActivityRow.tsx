import { AccountStatusBadge } from './AccountStatusBadge'
import { Cell, CellText, RowShell, TwoLine } from './TableRowParts'

type ActivityRowProps = {
  /** e.g. "Today, 10:42" */
  time: string
  user: string
  userRole: string
  action: string
  module: string
  result: 'success' | 'failed'
  className?: string
}

/** Admin — System Activity log row (Figma "Activity Row"). Result chip reuses Account Status Badge. */
export function ActivityRow(p: ActivityRowProps) {
  return (
    <RowShell className={p.className}>
      <Cell className="w-[130px]">
        <CellText muted>{p.time}</CellText>
      </Cell>
      <Cell className="w-[220px]">
        <TwoLine primary={p.user} secondary={p.userRole} />
      </Cell>
      <Cell className="w-[330px]">
        <CellText medium>{p.action}</CellText>
      </Cell>
      <Cell className="w-[150px]">
        <CellText>{p.module}</CellText>
      </Cell>
      <Cell className="flex-1 shrink">
        {p.result === 'success' ? (
          <AccountStatusBadge status="active" label="Success" />
        ) : (
          <AccountStatusBadge status="locked" label="Failed" />
        )}
      </Cell>
    </RowShell>
  )
}
