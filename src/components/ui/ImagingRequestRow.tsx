import type { CaseStatus, Priority } from '@/types/domain'
import { Button } from './Button'
import { PriorityBadge } from './PriorityBadge'
import { StatusBadge } from './StatusBadge'
import { ActionCell, Cell, RowShell, TwoLine } from './TableRowParts'

type ImagingRequestRowProps = {
  patient: string
  /** e.g. "ER-2026-00418 · 34 y" */
  visit: string
  exam: string
  /** e.g. "AP + Lateral · Left" */
  view: string
  requestedBy: string
  /** e.g. "Requested 10:05" */
  requestedAt: string
  priority: Priority
  status: CaseStatus
  onOpen?: () => void
  className?: string
}

/** Radiology Technician — Imaging Requests table row (Figma "Imaging Request Row"). */
export function ImagingRequestRow(p: ImagingRequestRowProps) {
  return (
    <RowShell onClick={p.onOpen} className={p.className}>
      <Cell className="w-[230px]">
        <TwoLine primary={p.patient} secondary={p.visit} />
      </Cell>
      <Cell className="w-[200px]">
        <TwoLine primary={p.exam} secondary={p.view} />
      </Cell>
      <Cell className="w-[170px]">
        <TwoLine primary={p.requestedBy} secondary={p.requestedAt} />
      </Cell>
      <Cell className="w-[110px]">
        <PriorityBadge level={p.priority} />
      </Cell>
      <Cell className="w-[150px]">
        <StatusBadge status={p.status} />
      </Cell>
      <ActionCell>
        <Button variant="neutral" onClick={p.onOpen}>
          Open
        </Button>
      </ActionCell>
    </RowShell>
  )
}
