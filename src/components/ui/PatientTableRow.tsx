import { CircleCheck, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Avatar } from './Avatar'
import { Button } from './Button'

const COLS = {
  age: 'w-[130px]',
  phone: 'w-[160px]',
  lastVisit: 'w-[140px]',
  record: 'w-[170px]',
  action: 'w-[110px]',
}

type PatientTableRowProps = {
  name: string
  /** e.g. "PT-004182" */
  patientId: string
  /** e.g. "34 · Female" */
  ageSex: string
  phone: string
  lastVisit: string
  recordComplete: boolean
  selected?: boolean
  onView?: () => void
  className?: string
}

/** Patient list row, first column flexible (Figma "Patient Table Row"). */
export function PatientTableRow(p: PatientTableRowProps) {
  return (
    <div
      role="row"
      aria-selected={p.selected}
      onClick={p.onView}
      className={cn(
        'flex h-16 items-center border-b px-2 transition-colors',
        p.selected
          ? 'border-l-3 border-b-gray-50 border-l-primary-500 bg-primary-50'
          : 'border-gray-50 hover:bg-primary-25',
        p.onView && 'cursor-pointer',
        p.className,
      )}
    >
      <div role="cell" className="flex min-w-0 flex-1 items-center gap-2 px-3">
        <Avatar name={p.name} size="md" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="truncate text-14-semibold text-gray-800">{p.name}</p>
          <p className="text-12-regular text-gray-500">{p.patientId}</p>
        </div>
      </div>
      <p
        role="cell"
        className={cn('shrink-0 truncate px-3 text-14-regular text-gray-700', COLS.age)}
      >
        {p.ageSex}
      </p>
      <p
        role="cell"
        className={cn('shrink-0 truncate px-3 text-14-regular text-gray-700', COLS.phone)}
      >
        {p.phone}
      </p>
      <p
        role="cell"
        className={cn('shrink-0 truncate px-3 text-14-regular text-gray-700', COLS.lastVisit)}
      >
        {p.lastVisit}
      </p>
      <div role="cell" className={cn('shrink-0 px-3', COLS.record)}>
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-12-medium whitespace-nowrap',
            p.recordComplete ? 'bg-green-50 text-green-700' : 'bg-warning-100 text-warning-800',
          )}
        >
          {p.recordComplete ? (
            <CircleCheck className="size-3" aria-hidden />
          ) : (
            <TriangleAlert className="size-3" aria-hidden />
          )}
          {p.recordComplete ? 'Record complete' : 'Record incomplete'}
        </span>
      </div>
      <div
        role="cell"
        className={cn('flex shrink-0 justify-end px-3', COLS.action)}
        onClick={(e) => e.stopPropagation()}
      >
        <Button variant="text" onClick={p.onView}>
          View
        </Button>
      </div>
    </div>
  )
}

/** Column header for the patient list (Figma "Patient Table Header"). */
export function PatientTableHeader({ className }: { className?: string }) {
  const head = 'shrink-0 px-3 text-14-semibold text-primary-700'
  return (
    <div role="row" className={cn('flex h-11 items-center bg-primary-25 px-2', className)}>
      <p role="columnheader" className="min-w-0 flex-1 px-3 text-14-semibold text-primary-700">
        Patient
      </p>
      <p role="columnheader" className={cn(head, COLS.age)}>
        Age · Sex
      </p>
      <p role="columnheader" className={cn(head, COLS.phone)}>
        Phone
      </p>
      <p role="columnheader" className={cn(head, COLS.lastVisit)}>
        Last visit
      </p>
      <p role="columnheader" className={cn(head, COLS.record)}>
        Record
      </p>
      <span className={cn('shrink-0', COLS.action)} />
    </div>
  )
}
