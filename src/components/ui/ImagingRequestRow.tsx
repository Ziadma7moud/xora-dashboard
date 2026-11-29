import { cn } from '@/lib/cn'
import type { CaseStatus, Priority } from '@/types/domain'
import { Button } from './Button'
import { PendingTag } from './PendingTag'
import { PriorityBadge } from './PriorityBadge'
import { StatusBadge } from './StatusBadge'
import { ActionCell, Cell, RowShell, TwoLine } from './TableRowParts'

/** Column widths shared by the row and its table header (Figma "Imaging Request Row" 4024:3146). */
const IMAGING_REQUEST_COLUMNS = {
  patient: 'w-[230px]',
  // Figma: exam 200 / priority 110. Priority gets 20px from Exam so the "Priority pending" tag
  // (requests created at Reception, not drawn in Figma) does not touch the status badge.
  exam: 'w-[180px]',
  requestedBy: 'w-[170px]',
  priority: 'w-[130px]',
  status: 'w-[150px]',
}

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
  /** `null` = no priority yet: shows the Pending Tag. */
  priority: Priority | null
  status: CaseStatus
  /** Button text: Open / Status / Resolve / Review (Figma 4032:10040). */
  actionLabel?: string
  onOpen?: () => void
  className?: string
}

/** Radiology Technician — Imaging Requests table row (Figma "Imaging Request Row"). */
export function ImagingRequestRow({ actionLabel = 'Open', ...p }: ImagingRequestRowProps) {
  const cols = IMAGING_REQUEST_COLUMNS
  return (
    <RowShell onClick={p.onOpen} className={p.className}>
      <Cell shrink className={cols.patient}>
        <TwoLine primary={p.patient} secondary={p.visit} />
      </Cell>
      <Cell shrink className={cols.exam}>
        <TwoLine primary={p.exam} secondary={p.view} />
      </Cell>
      <Cell shrink className={cols.requestedBy}>
        <TwoLine primary={p.requestedBy} secondary={p.requestedAt} />
      </Cell>
      <div role="cell" className={cn('flex shrink-0 items-start', cols.priority)}>
        {p.priority ? <PriorityBadge level={p.priority} /> : <PendingTag className="h-7" />}
      </div>
      <Cell className={cols.status}>
        <StatusBadge status={p.status} />
      </Cell>
      {/* Same minimum in every row (widest label, "Resolve") so columns line up when they shrink. */}
      <ActionCell className="min-w-[88px]">
        <Button variant="neutral" className="min-w-[71px]" onClick={p.onOpen}>
          {actionLabel}
        </Button>
      </ActionCell>
    </RowShell>
  )
}

const headerCell = 'min-w-0 truncate whitespace-nowrap'

/** primary/25 header above the rows: Patient · Exam · Requested by · Priority · Status · Action. */
export function ImagingRequestHeader() {
  const cols = IMAGING_REQUEST_COLUMNS
  return (
    <div
      role="row"
      className="flex gap-3 rounded-lg bg-primary-25 py-2 pr-4 pl-3 text-14-semibold text-primary-600"
    >
      <span role="columnheader" className={cn(headerCell, 'shrink', cols.patient)}>
        Patient
      </span>
      <span role="columnheader" className={cn(headerCell, 'shrink', cols.exam)}>
        Exam
      </span>
      <span role="columnheader" className={cn(headerCell, 'shrink', cols.requestedBy)}>
        Requested by
      </span>
      <span role="columnheader" className={cn(headerCell, 'shrink-0', cols.priority)}>
        Priority
      </span>
      <span role="columnheader" className={cn(headerCell, 'shrink-0', cols.status)}>
        Status
      </span>
      <span role="columnheader" className={cn(headerCell, 'min-w-[88px] flex-1')}>
        Action
      </span>
    </div>
  )
}
