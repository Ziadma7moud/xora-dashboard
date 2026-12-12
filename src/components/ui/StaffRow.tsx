import { ArrowDown, ArrowUp } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { AccountStatus } from '@/types/domain'
import { AccountStatusBadge } from './AccountStatusBadge'
import { Button } from './Button'
import { CellText, RowShell, TwoLine } from './TableRowParts'

/** Figma widths at 1440 (4024:3196); a little narrower below so the name keeps room at 1280. */
const COLS = {
  role: 'w-[150px] min-[1440px]:w-[170px]',
  department: 'w-[120px] min-[1440px]:w-[170px]',
  status: 'w-[130px]',
  lastActive: 'w-[110px] min-[1440px]:w-[120px]',
  action: 'w-24',
}

const cell = 'flex min-w-0 shrink-0 items-start overflow-hidden'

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

/** Admin — User Management table row, first column flexible (Figma "Staff Row"). */
export function StaffRow(p: StaffRowProps) {
  return (
    <RowShell onClick={p.onView} className={p.className}>
      <div role="cell" className="flex min-w-0 flex-1 items-start overflow-hidden">
        <TwoLine primary={p.name} secondary={p.email} />
      </div>
      <div role="cell" className={cn(cell, COLS.role)}>
        <CellText>{p.role}</CellText>
      </div>
      <div role="cell" className={cn(cell, COLS.department)}>
        <CellText>{p.department}</CellText>
      </div>
      <div role="cell" className={cn(cell, COLS.status)}>
        <AccountStatusBadge status={p.status} />
      </div>
      <div role="cell" className={cn(cell, COLS.lastActive)}>
        <CellText muted>{p.lastActive}</CellText>
      </div>
      <div role="cell" className={cn('flex shrink-0', COLS.action)}>
        <Button
          variant="neutral"
          aria-label={`View ${p.name}`}
          onClick={(e) => {
            e.stopPropagation()
            p.onView?.()
          }}
        >
          View
        </Button>
      </div>
    </RowShell>
  )
}

type StaffHeaderProps = {
  /** Direction of the Name sort; omit for a plain (not sortable) header. */
  sort?: 'name' | '-name'
  onSortName?: () => void
}

/** Column titles of the staff table (Figma "Table header", 4046:24078). */
export function StaffHeader({ sort, onSortName }: StaffHeaderProps) {
  const Arrow = sort === '-name' ? ArrowUp : ArrowDown
  return (
    <div
      role="row"
      className="flex items-start gap-3 rounded-lg bg-primary-25 py-2 pr-4 pl-3 text-14-semibold text-primary-600"
    >
      <div role="columnheader" className="min-w-0 flex-1">
        {onSortName ? (
          <button
            type="button"
            onClick={onSortName}
            aria-label={`Sort by name, ${sort === '-name' ? 'Z to A' : 'A to Z'}`}
            className="inline-flex cursor-pointer items-center gap-1 rounded hover:underline focus-visible:outline-3 focus-visible:outline-primary-200"
          >
            Name
            <Arrow className="size-3.5" aria-hidden />
          </button>
        ) : (
          'Name'
        )}
      </div>
      <div role="columnheader" className={cn('shrink-0', COLS.role)}>
        Role
      </div>
      <div role="columnheader" className={cn('shrink-0', COLS.department)}>
        Department
      </div>
      <div role="columnheader" className={cn('shrink-0', COLS.status)}>
        Status
      </div>
      <div role="columnheader" className={cn('shrink-0', COLS.lastActive)}>
        Last active
      </div>
      <div role="columnheader" className={cn('shrink-0', COLS.action)}>
        Action
      </div>
    </div>
  )
}
