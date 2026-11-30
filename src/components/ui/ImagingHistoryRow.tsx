import { cn } from '@/lib/cn'
import type { BadgeStatus } from '@/types/domain'
import { Button } from './Button'
import { StatusBadge } from './StatusBadge'
import { Cell, CellText, RowShell, TwoLine } from './TableRowParts'

/** Column widths shared by the row and its table header (Figma "Imaging History Row" 4024:3227). */
const COLUMNS = {
  date: 'w-[130px]',
  patient: 'w-[220px]',
  exam: 'w-[200px]',
  file: 'w-[150px]',
  status: 'w-[140px]',
}

type ImagingHistoryRowProps = {
  /** e.g. "Today, 10:38" */
  date: string
  patient: string
  visit: string
  /** e.g. "Wrist X-ray · AP + Lat" */
  exam: string
  /** One line per uploaded image. */
  files: string[]
  status: BadgeStatus
  onView?: () => void
  className?: string
}

/** Radiology Technician — Imaging History table row. */
export function ImagingHistoryRow(p: ImagingHistoryRowProps) {
  return (
    <RowShell onClick={p.onView} className={p.className}>
      <Cell className={COLUMNS.date}>
        <CellText muted>{p.date}</CellText>
      </Cell>
      <Cell shrink="first" className={COLUMNS.patient}>
        <TwoLine primary={p.patient} secondary={p.visit} />
      </Cell>
      <Cell shrink className={COLUMNS.exam}>
        <CellText>{p.exam}</CellText>
      </Cell>
      <Cell shrink className={COLUMNS.file}>
        <div className="min-w-0">
          {p.files.map((file) => (
            <CellText key={file} muted>
              {file}
            </CellText>
          ))}
        </div>
      </Cell>
      {/* Not a `Cell`: the longest badge is a few px wider than the column and must not be cut. */}
      <div role="cell" className={cn('flex shrink-0', COLUMNS.status)}>
        <StatusBadge status={p.status} />
      </div>
      <div role="cell" className="shrink-0" onClick={(e) => e.stopPropagation()}>
        <Button variant="neutral" onClick={p.onView}>
          View
        </Button>
      </div>
    </RowShell>
  )
}

const headerCell = 'min-w-0 truncate whitespace-nowrap'

/** primary/25 header above the rows: Date · Patient · Exam · File · AI status · Action. */
export function ImagingHistoryHeader() {
  const columns = [
    { label: 'Date', className: cn('shrink-0', COLUMNS.date) },
    { label: 'Patient', className: cn('shrink-4', COLUMNS.patient) },
    { label: 'Exam', className: cn('shrink', COLUMNS.exam) },
    { label: 'File', className: cn('shrink', COLUMNS.file) },
    { label: 'AI status', className: cn('shrink-0', COLUMNS.status) },
    // As wide as the View button, so the columns line up when they shrink.
    { label: 'Action', className: 'w-[68px] shrink-0' },
  ]
  return (
    <div
      role="row"
      className="flex gap-3 rounded-lg bg-primary-25 py-2 pr-4 pl-3 text-14-semibold text-primary-600"
    >
      {columns.map((c) => (
        <span key={c.label} role="columnheader" className={cn(headerCell, c.className)}>
          {c.label}
        </span>
      ))}
    </div>
  )
}
