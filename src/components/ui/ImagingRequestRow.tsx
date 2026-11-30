import { cn } from '@/lib/cn'
import type { BadgeStatus } from '@/types/domain'
import { Button } from './Button'
import { StatusBadge } from './StatusBadge'
import { Cell, RowShell, TwoLine } from './TableRowParts'

/**
 * Column widths shared by the row and its table header (Figma 4032:10040). Status takes the rest,
 * and the action sits at the right edge.
 */
const IMAGING_REQUEST_COLUMNS = {
  patient: 'w-[230px]',
  exam: 'w-[200px]',
  requestedBy: 'w-[170px]',
  status: 'min-w-[140px] flex-1',
  action: 'w-[71px] shrink-0',
}

type ImagingRequestRowProps = {
  patient: string
  /** e.g. "PT-004182 · ER-2026-00418 · 35 y" */
  visit: string
  exam: string
  /** e.g. "AP + Lateral · Left" */
  view: string
  requestedBy: string
  /** e.g. "Requested 10:05" */
  requestedAt: string
  status: BadgeStatus
  /** Button text: Open / Status / Resolve (Figma 4032:10040). */
  actionLabel?: string
  onOpen?: () => void
  className?: string
}

/**
 * Radiology Technician — Imaging Requests table row (Figma "Imaging Request Row"). There is no
 * priority: a request has none before the AI result (API contract).
 */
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
      {/* Not a `Cell`: it grows to fill the row, and the badge must not be cut. */}
      <div role="cell" className={cn('flex', cols.status)}>
        <StatusBadge status={p.status} />
      </div>
      {/* One width for every label (Open / Status / Resolve). */}
      <div role="cell" className={cols.action} onClick={(e) => e.stopPropagation()}>
        <Button variant="neutral" className="w-full px-0!" onClick={p.onOpen}>
          {actionLabel}
        </Button>
      </div>
    </RowShell>
  )
}

const headerCell = 'min-w-0 truncate whitespace-nowrap'

/** primary/25 header above the rows: Patient · Exam · Requested by · Status · Action. */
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
      <span role="columnheader" className={cn(headerCell, cols.status)}>
        Status
      </span>
      <span role="columnheader" className={cn(headerCell, 'text-right', cols.action)}>
        Action
      </span>
    </div>
  )
}
