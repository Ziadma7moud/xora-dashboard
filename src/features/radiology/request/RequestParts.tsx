import type { ReactNode } from 'react'
import {
  AccountStatusBadge,
  Avatar,
  Button,
  EmptyState,
  Stepper,
  WaitingTimer,
} from '@/components/ui'
import type { ImagingRequestDetails } from '@/api'
import { CardSkeleton, HeaderSkeleton } from '@/features/reception/patients/details/DetailCard'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { GENDER_LABEL } from '@/lib/patientRecord'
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
 * "Waiting 18 min" since the X-ray was ordered, in the compact orange style of Figma 4033:11088.
 * No due time exists before the AI result, so the style never changes.
 */
function RequestTimer({ request }: { request: ImagingRequestDetails }) {
  const now = useNow(30_000)
  return (
    <WaitingTimer
      state="almost-due"
      size="compact"
      label={`Waiting ${waitingMinutes(request, now)} min`}
    />
  )
}

/**
 * Patient header: avatar, name, "ER-2026-00418 · 35 years · Female", waiting time, actions.
 * `meta` replaces the line under the name (X-ray Upload shows the exam and a "Verified 10:31" badge).
 */
export function RequestHeaderCard({
  request,
  actions,
  meta,
}: {
  request: ImagingRequestDetails
  actions: ReactNode
  meta?: ReactNode
}) {
  const { patient } = request
  return (
    <section className="flex items-center justify-between gap-4 rounded-xl border border-gray-100 bg-gray-25 px-6 py-4">
      <div className="flex min-w-0 items-center gap-4">
        <Avatar name={patient.fullName} size="hero" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="truncate text-24-semibold text-gray-800">{patient.fullName}</h1>
          <div className="flex flex-wrap items-center gap-2">
            {meta ?? (
              <>
                <p className="text-14-regular whitespace-nowrap text-gray-500">
                  {request.visitCode} · {patient.age} years · {GENDER_LABEL[patient.gender]}
                </p>
                <RequestTimer request={request} />
                {request.verifiedAt && <AccountStatusBadge status="active" label="Verified" />}
              </>
            )}
          </div>
        </div>
      </div>
      <div className="flex shrink-0 gap-3">{actions}</div>
    </section>
  )
}

/** Verify patient → Upload X-ray → AI analysis. Details and verification sit on step 1. */
export function RequestStepper({ current = 1 }: { current?: number }) {
  return (
    <Stepper
      steps={['Verify patient', 'Upload X-ray', 'AI analysis']}
      current={current}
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
