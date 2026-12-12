import { Building2 } from 'lucide-react'
import { SkeletonRow } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { DepartmentOverview } from '@/types/models'

/** "Doctors on shift", "Technicians on shift"…: the contract has the count, not the noun. */
const STAFF_NOUN: Record<string, string> = {
  Emergency: 'Doctors',
  Reception: 'Staff',
  Radiology: 'Technicians',
  'IT & Operations': 'Admins',
}

const tile = 'flex flex-col gap-1 rounded-lg bg-primary-25 px-3 py-2.5'

/** One department card (Figma "Department card", 4050:28292). */
export function DepartmentCard({ department: d }: { department: DepartmentOverview }) {
  const noun = STAFF_NOUN[d.name] ?? 'Staff'
  const coverage = d.staffTotal ? Math.round((d.staffOnShift / d.staffTotal) * 100) : 0
  const high = d.load === 'high'
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-gray-100 bg-gray-25 p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
            <Building2 className="size-5" aria-hidden />
          </span>
          <h2 className="text-18-semibold text-gray-800">{d.name}</h2>
        </div>
        <span
          className={cn(
            'rounded-full px-2 py-0.5 text-12-medium',
            high ? 'bg-warning-100 text-warning-600' : 'bg-green-50 text-green-600',
          )}
        >
          {high ? 'High load' : 'Normal'}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className={tile}>
          <p className="text-20-semibold text-gray-800">
            {d.staffOnShift} / {d.staffTotal}
          </p>
          <p className="text-12-regular text-gray-500">{noun} on shift</p>
        </div>
        {d.metrics.slice(0, 2).map((m) => (
          <div key={m.label} className={tile}>
            <p className="text-20-semibold text-gray-800">{m.value}</p>
            <p className="text-12-regular text-gray-500">{m.label}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-12-regular text-gray-600">
          Shift coverage · {d.staffOnShift} of {d.staffTotal} on duty
        </p>
        <div
          role="progressbar"
          aria-valuenow={coverage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${d.name} shift coverage`}
          className="h-2 w-full overflow-hidden rounded-full bg-gray-50"
        >
          <div className="h-full rounded-full bg-primary-500" style={{ width: `${coverage}%` }} />
        </div>
      </div>
      {d.note && <p className="text-12-regular text-gray-500">{d.note}</p>}
    </section>
  )
}

/** Four placeholder cards while the overview loads (Figma 4238:40954). */
export function DepartmentSkeleton() {
  return (
    <div role="status" className="grid grid-cols-2 gap-4">
      <span className="sr-only">Loading departments…</span>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex flex-col rounded-xl border border-gray-100 bg-gray-25 p-6">
          <SkeletonRow flush />
          <SkeletonRow flush />
          <SkeletonRow flush />
        </div>
      ))}
    </div>
  )
}
