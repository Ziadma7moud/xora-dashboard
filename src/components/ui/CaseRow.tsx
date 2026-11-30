import type { BadgeStatus, Priority, TimerState } from '@/types/domain'
import { Button } from './Button'
import { PriorityBadge } from './PriorityBadge'
import { StatusBadge } from './StatusBadge'
import { ActionCell, Cell, CellText, RowShell, TwoLine } from './TableRowParts'
import { WaitingTimer } from './WaitingTimer'

type CaseRowProps = {
  patient: string
  visit: string
  complaint: string
  priority: Priority
  timer: { state: TimerState; label: string }
  status: BadgeStatus
  onOpen?: () => void
  className?: string
}

/** Doctor — Assigned cases / priority table row (Figma "Case Row"). */
export function CaseRow(p: CaseRowProps) {
  return (
    <RowShell onClick={p.onOpen} className={p.className}>
      <Cell className="w-[220px]">
        <TwoLine primary={p.patient} secondary={p.visit} />
      </Cell>
      <Cell className="w-[200px]">
        <CellText>{p.complaint}</CellText>
      </Cell>
      <Cell className="w-[110px]">
        <PriorityBadge level={p.priority} />
      </Cell>
      <Cell className="w-[150px]">
        <WaitingTimer state={p.timer.state} label={p.timer.label} size="compact" />
      </Cell>
      <Cell className="w-[140px]">
        <StatusBadge status={p.status} />
      </Cell>
      <ActionCell>
        <Button variant="neutral" onClick={p.onOpen}>
          Open case
        </Button>
      </ActionCell>
    </RowShell>
  )
}
