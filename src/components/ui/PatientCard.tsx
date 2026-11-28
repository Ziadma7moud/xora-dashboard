import { ChevronRight, Phone } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Avatar } from './Avatar'

type PatientCardProps = {
  name: string
  patientId: string
  /** e.g. "35 years · Female" */
  ageSex: string
  phone?: string
  /** Opens the patient record (the whole card is the button). */
  onOpen?: () => void
  className?: string
}

/**
 * Patient search result / list card (Figma "Patient Card" 2023:630): avatar, name, patient file,
 * age · sex and phone. Used for the duplicate-patient match on Register new patient.
 */
export function PatientCard({
  name,
  patientId,
  ageSex,
  phone,
  onOpen,
  className,
}: PatientCardProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        'flex w-[380px] cursor-pointer flex-col gap-3 rounded-xl border border-gray-50 bg-gray-25 p-4 text-left',
        'hover:border-gray-100 focus-visible:outline-2 focus-visible:outline-primary-400',
        className,
      )}
    >
      <span className="flex w-full items-center gap-3">
        <Avatar name={name} size="lg" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-16-semibold text-gray-800">{name}</span>
          <span className="truncate text-12-regular text-gray-500">Patient file {patientId}</span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-gray-500" aria-hidden />
      </span>
      <span className="flex flex-col gap-1.5 text-14-regular text-gray-700">
        <span>{ageSex}</span>
        {phone && (
          <span className="flex items-center gap-1.5">
            <Phone className="size-3.5 shrink-0 text-gray-500" aria-hidden />
            {phone}
          </span>
        )}
      </span>
    </button>
  )
}
