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
      <Cell className="w-[110px] min-[1440px]:w-[130px]">
        <CellText muted>{p.time}</CellText>
      </Cell>
      <Cell className="w-[180px] min-[1440px]:w-[220px]">
        <TwoLine primary={p.user} secondary={p.userRole} />
      </Cell>
      <Cell className="flex-1" shrink>
        <CellText medium title={p.action}>
          {p.action}
        </CellText>
      </Cell>
      <Cell className="w-[110px] min-[1440px]:w-[150px]">
        <CellText>{p.module}</CellText>
      </Cell>
      <Cell className="w-[90px] min-[1440px]:w-[132px]">
        {p.result === 'success' ? (
          <AccountStatusBadge status="active" label="Success" />
        ) : (
          <AccountStatusBadge status="locked" label="Failed" />
        )}
      </Cell>
    </RowShell>
  )
}

/** Column titles of the activity table (Figma "Table header", 4052:27872). */
export function ActivityHeader() {
  return (
    <div
      role="row"
      className="flex items-start gap-3 rounded-lg bg-primary-25 py-2 pr-4 pl-3 text-14-semibold text-primary-600"
    >
      <p role="columnheader" className="w-[110px] shrink-0 min-[1440px]:w-[130px]">
        Time
      </p>
      <p role="columnheader" className="w-[180px] shrink-0 min-[1440px]:w-[220px]">
        User
      </p>
      <p role="columnheader" className="min-w-0 flex-1">
        Action
      </p>
      <p role="columnheader" className="w-[110px] shrink-0 min-[1440px]:w-[150px]">
        Module
      </p>
      <p role="columnheader" className="w-[90px] shrink-0 min-[1440px]:w-[132px]">
        Result
      </p>
    </div>
  )
}
