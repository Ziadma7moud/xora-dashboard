import type { ReactNode } from 'react'
import {
  AccountStatusBadge,
  Avatar,
  Button,
  EmptyState,
  PendingTag,
  PriorityBadge,
  Stepper,
  WaitingTimer,
} from '@/components/ui'
import type { ImagingRequestDetails } from '@/api'
import { CardSkeleton, HeaderSkeleton } from '@/features/reception/patients/details/DetailCard'
import { visitTimer } from '@/features/reception/visits/shared/visitText'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { ageOf } from '@/lib/patientRecord'
import { waitingMinutes } from '../shared/requestText'

/** Section card on the request pages: gray/100 border, 24px padding, 18/semibold title. */
export function RequestCard({
  title,
  children,
  className,
}: {
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-xl border border-gray-100 bg-gray-25 p-6',
        className,
      )}
    >
      <h2 className="text-18-semibold text-gray-800">{title}</h2>
      {children}
    </section>
  )
}

/** Two Info Fields side by side (Figma "Field row"). */
export function FieldRow({ children }: { children: ReactNode }) {
  return <div className="flex items-start gap-6 *:min-w-0 *:flex-1">{children}</div>
}

/**
 * Waiting Timer in the request header: "Waiting 18 min" while within the allowed wait; past it the
 * timer switches to the Overdue style and text. No priority yet → "Timer set by system".
 */
function RequestTimer({ request }: { request: ImagingRequestDetails }) {
  const now = useNow(30_000)
  const timer = visitTimer(request, now)
  if (!timer) return <PendingTag size="regular" type="timer" />
  const label =
    timer.state === 'overdue' ? timer.label : `Waiting ${waitingMinutes(request, now)} min`
  return <WaitingTimer state={timer.state} label={label} />
}

/** Patient header: avatar, name, "ER-2026-00418 · 35 years · Female", priority, timer, actions. */
export function RequestHeaderCard({
  request,
  actions,
}: {
  request: ImagingRequestDetails
  actions: ReactNode
}) {
  const { patient } = request
  return (
    <section className="flex items-center justify-between gap-4 rounded-xl border border-gray-100 bg-gray-25 px-6 py-4">
      <div className="flex min-w-0 items-center gap-4">
        <Avatar name={patient.name} size="hero" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="truncate text-24-semibold text-gray-800">{patient.name}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-14-regular whitespace-nowrap text-gray-500">
              {request.id} · {ageOf(patient.dateOfBirth)} years · {patient.sex}
            </p>
            {request.priority ? (
              <PriorityBadge level={request.priority} />
            ) : (
              <PendingTag size="regular" square />
            )}
            <RequestTimer request={request} />
            {request.verification && <AccountStatusBadge status="active" label="Verified" />}
          </div>
        </div>
      </div>
      <div className="flex shrink-0 gap-3">{actions}</div>
    </section>
  )
}

/** Verify patient → Upload X-ray → AI analysis. Both request pages sit on step 1. */
export function RequestStepper() {
  return (
    <Stepper
      steps={['Verify patient', 'Upload X-ray', 'AI analysis']}
      current={1}
      className="w-[640px] max-w-full"
    />
  )
}

/** Loading skeleton shared by the request pages. */
export function RequestSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">Loading request…</span>
      <HeaderSkeleton />
      <div className="grid grid-cols-[minmax(0,640fr)_minmax(0,428fr)] items-start gap-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  )
}

/** The request could not be loaded (not drawn in Figma; same pattern as Visit details). */
export function RequestError({ onRetry }: { onRetry: () => void }) {
  return (
    <section className="flex justify-center rounded-xl border border-gray-50 bg-gray-25 px-5 py-[18px]">
      <EmptyState
        type="error"
        title="Could not load this request"
        description="We could not reach the server. Check your connection and try again."
        action={<Button onClick={onRetry}>Retry</Button>}
      />
    </section>
  )
}
