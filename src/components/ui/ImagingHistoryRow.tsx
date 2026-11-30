import type { BadgeStatus } from '@/types/domain'
import { Button } from './Button'
import { StatusBadge } from './StatusBadge'
import { ActionCell, Cell, CellText, RowShell, TwoLine } from './TableRowParts'

type ImagingHistoryRowProps = {
  /** e.g. "12 Nov, 10:14" */
  date: string
  patient: string
  visit: string
  /** e.g. "Wrist X-ray · AP + Lateral" */
  exam: string
  file: string
  status: BadgeStatus
  onView?: () => void
  className?: string
}

/** Radiology Technician — Imaging History table row (Figma "Imaging History Row"). */
export function ImagingHistoryRow(p: ImagingHistoryRowProps) {
  return (
    <RowShell onClick={p.onView} className={p.className}>
      <Cell className="w-[130px]">
        <CellText muted>{p.date}</CellText>
      </Cell>
      <Cell className="w-[220px]">
        <TwoLine primary={p.patient} secondary={p.visit} />
      </Cell>
      <Cell className="w-[200px]">
        <CellText>{p.exam}</CellText>
      </Cell>
      <Cell className="w-[150px]">
        <CellText muted>{p.file}</CellText>
      </Cell>
      <Cell className="w-[140px]">
        <StatusBadge status={p.status} />
      </Cell>
      <ActionCell>
        <Button variant="neutral" onClick={p.onView}>
          View
        </Button>
      </ActionCell>
    </RowShell>
  )
}
