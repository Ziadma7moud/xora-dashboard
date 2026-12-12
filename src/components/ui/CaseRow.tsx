import type { BadgeStatus, Priority, TimerState } from '@/types/domain'
import { Button } from './Button'
import { PendingTag } from './PendingTag'
import { PriorityBadge } from './PriorityBadge'
import { StatusBadge } from './StatusBadge'
import { ActionCell, Cell, CellText, RowShell, TwoLine } from './TableRowParts'
import { WaitingTimer } from './WaitingTimer'

/**
 * Figma: Patient 220, Chief complaint 200, Priority 110, Waiting 150, Status 140. Priority is 124px
 * here, taken from Patient, so "Priority pending" fits.
 */
const COLS = {
  patient: 'w-[206px]',
  complaint: 'w-[200px]',
  priority: 'w-[124px]',
  waiting: 'w-[150px]',
  status: 'w-[140px]',
}

type CaseRowProps = {
  patient: string
  visit: string
  complaint: string
  /** `null` = no AI result yet: the row shows the pending tags. */
  priority: Priority | null
  timer: { state: TimerState; label: string } | null
  status: BadgeStatus
  /** "Open case" or "Continue" for a case under review. */
  actionLabel?: string
  onOpen?: () => void
  className?: string
}

/** Doctor — Assigned cases / priority table row (Figma "Case Row"). */
export function CaseRow(p: CaseRowProps) {
  return (
    <RowShell onClick={p.onOpen} className={p.className}>
      <Cell className={COLS.patient} shrink>
        <TwoLine primary={p.patient} secondary={p.visit} />
      </Cell>
      <Cell className={COLS.complaint} shrink>
        <CellText>{p.complaint}</CellText>
      </Cell>
      <Cell className={COLS.priority}>
        {p.priority ? <PriorityBadge level={p.priority} /> : <PendingTag square />}
      </Cell>
      <Cell className={COLS.waiting}>
        {p.timer ? (
          <WaitingTimer state={p.timer.state} label={p.timer.label} size="compact" />
        ) : (
          <PendingTag type="timer" />
        )}
      </Cell>
      <Cell className={COLS.status}>
        <StatusBadge status={p.status} />
      </Cell>
      <ActionCell className="min-w-[106px]">
        <Button variant="neutral" onClick={p.onOpen}>
          {p.actionLabel ?? 'Open case'}
        </Button>
      </ActionCell>
    </RowShell>
  )
}

/** Header of the Assigned Cases table. */
export function CaseHeader() {
  const cell = 'min-w-0 truncate'
  return (
    <div
      role="row"
      className="flex items-center gap-3 rounded-lg bg-primary-25 py-2 pr-4 pl-3 text-14-semibold text-primary-600"
    >
      <span role="columnheader" className={`${cell} ${COLS.patient}`}>
        Patient
      </span>
      <span role="columnheader" className={`${cell} ${COLS.complaint}`}>
        Chief complaint
      </span>
      <span role="columnheader" className={`shrink-0 ${COLS.priority}`}>
        Priority
      </span>
      <span role="columnheader" className={`shrink-0 ${COLS.waiting}`}>
        Waiting
      </span>
      <span role="columnheader" className={`shrink-0 ${COLS.status}`}>
        Status
      </span>
      <span role="columnheader" className="min-w-[106px] flex-1">
        Action
      </span>
    </div>
  )
}
