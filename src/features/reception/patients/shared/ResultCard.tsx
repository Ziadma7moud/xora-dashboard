import { CircleCheck } from 'lucide-react'
import type { ReactNode } from 'react'

/**
 * Success card that replaces a patient form once it is saved ("Patient registered" 2497:31135,
 * "Patient information updated" 4168:34433): 520×280, centred in the 1024px frame.
 */
export function ResultCard({
  title,
  description,
  actions,
}: {
  title: string
  description: string
  actions: ReactNode
}) {
  return (
    <div className="flex justify-center pt-[243px]">
      <section
        role="status"
        className="flex h-[280px] w-[520px] flex-col items-center justify-center gap-[14px] rounded-xl border border-gray-100 bg-gray-25 p-8 text-center"
      >
        <div className="flex size-14 items-center justify-center rounded-full bg-green-50">
          <CircleCheck className="size-8 text-green-600" strokeWidth={1.5} aria-hidden />
        </div>
        <h1 className="text-28-semibold text-gray-800">{title}</h1>
        <p className="text-14-regular text-gray-500">{description}</p>
        <div className="flex items-start justify-center gap-3">{actions}</div>
      </section>
    </div>
  )
}
