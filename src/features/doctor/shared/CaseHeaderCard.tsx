import type { ReactNode } from 'react'
import { AiUnavailableTag, Avatar, PriorityBadge, StatusBadge, WaitingTimer } from '@/components/ui'
import { useNow } from '@/hooks/useNow'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { seenAtOf, visitBadge } from '@/lib/visit'
import type { Visit } from '@/types/models'
import { caseMeta } from './caseText'
import { caseHeaderTimer } from './caseTimer'

const card =
  'flex items-center justify-between gap-4 rounded-xl border border-gray-100 bg-gray-25 px-6 py-4'

/**
 * Patient header of the case pages (Figma 4041:18319): avatar, name, visit line with priority,
 * timer and status, and the page's buttons. No priority badge before the AI result.
 */
export function CaseHeaderCard({ visit, actions }: { visit: Visit; actions?: ReactNode }) {
  const online = useOnlineStatus()
  const now = useNow(online ? 1000 : 60_000)
  const timer = caseHeaderTimer({ ...visit, seenAt: seenAtOf(visit) }, now)
  return (
    <section className={card}>
      <div className="flex min-w-0 items-center gap-4">
        <Avatar name={visit.patient.fullName} size="hero" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="truncate text-24-semibold text-gray-800">{visit.patient.fullName}</h1>
          <div className="flex min-h-7 flex-wrap items-center gap-2">
            <p className="text-14-regular whitespace-nowrap text-gray-500">{caseMeta(visit)}</p>
            {visit.priority && <PriorityBadge level={visit.priority} />}
            {visit.aiUnavailable && <AiUnavailableTag />}
            {timer && <WaitingTimer state={timer.state} label={timer.label} size="compact" />}
            <StatusBadge status={visitBadge(visit.status)} />
          </div>
        </div>
      </div>
      {actions && <div className="flex shrink-0 gap-3">{actions}</div>}
    </section>
  )
}

/** Header when the case could not be read (Figma 4247:42828). */
export function CaseHeaderUnavailable({ actions }: { actions?: ReactNode }) {
  return (
    <section className={card}>
      <div className="flex min-w-0 items-center gap-4">
        <span
          aria-hidden
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary-100 text-20-semibold text-primary-800"
        >
          ?
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-24-semibold text-gray-800">Patient details unavailable</h1>
          <p className="text-14-regular text-gray-500">
            No patient information is available for this case.
          </p>
        </div>
      </div>
      {actions}
    </section>
  )
}
