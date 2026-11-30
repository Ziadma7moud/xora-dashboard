import type { ReactNode } from 'react'
import { Avatar } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { PatientSummary } from '@/types/models'
import { patientMeta } from './visitText'

/**
 * Card used across Create ER visit and Visit details (Figma "Card": gray/50 border, 12px corners,
 * 24×16 padding, 16/semibold header with an optional text action on the right).
 */
export function VisitCard({
  title,
  action,
  gap = 'gap-[14px]',
  children,
  className,
}: {
  title?: string
  action?: ReactNode
  /** Space between header and rows: 14px on most cards, 12px on "What happens next". */
  gap?: string
  children?: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col rounded-xl border border-gray-50 bg-gray-25 px-6 py-4',
        gap,
        className,
      )}
    >
      {title && (
        <div className="flex items-center gap-2">
          <h2 className="min-w-0 flex-1 text-16-semibold text-gray-800">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

/** Figma "Detail row": 14/medium gray label of fixed width + 14/regular value, 6px vertical padding. */
export function DetailLine({
  label,
  children,
  labelWidth = 'w-[130px]',
}: {
  label: string
  children: ReactNode
  /** 130px in the main column, 90px in the 340px side cards. */
  labelWidth?: string
}) {
  return (
    <div className="flex items-start gap-3 py-1.5 text-14-regular">
      <p className={cn('shrink-0 text-14-medium text-gray-500', labelWidth)}>{label}</p>
      <div className="min-w-0 flex-1 text-gray-800">{children}</div>
    </div>
  )
}

/** Avatar (44px) + name + "PT-004191 · 29 years · Female" — the side "Patient" cards. */
export function PatientIdentity({ patient }: { patient: PatientSummary }) {
  return (
    <div className="flex items-center gap-[14px]">
      <Avatar name={patient.fullName} size="card" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-16-semibold text-gray-800">{patient.fullName}</p>
        <p className="truncate text-14-regular text-gray-500">{patientMeta(patient)}</p>
      </div>
    </div>
  )
}
