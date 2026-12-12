import type { ReactNode } from 'react'
import { PriorityBadge, Select, Switch, TextInput } from '@/components/ui'
import type { Priority } from '@/types/domain'

/** A white settings section with an 18/semibold title. */
function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-gray-25 p-6">
      <h2 className="text-18-semibold text-gray-800">{title}</h2>
      {children}
    </section>
  )
}

type ToggleProps = {
  title: string
  note: string
  checked: boolean
  disabled?: boolean
  onChange?: (checked: boolean) => void
}

/** Title, explanation and switch with a divider under them. */
function ToggleRow({ title, note, checked, disabled, onChange }: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-gray-50 pb-3">
      <div className="flex flex-col gap-0.5">
        <p className="text-14-semibold text-gray-800">{title}</p>
        <p className="text-12-regular text-gray-500">{note}</p>
      </div>
      <Switch label={title} checked={checked} disabled={disabled} onCheckedChange={onChange} />
    </div>
  )
}

const WAITS: { priority: Priority; text: string }[] = [
  { priority: 'critical', text: 'Immediate attention' },
  { priority: 'urgent', text: 'Maximum expected wait ≈ 10–15 min' },
  { priority: 'normal', text: 'Maximum expected wait ≈ 30 min' },
]

export function PriorityCard() {
  return (
    <Card title="Priority & waiting times">
      <p className="text-12-regular text-gray-400">
        Set by clinical policy. Read-only in the system.
      </p>
      {WAITS.map((w) => (
        <div
          key={w.priority}
          className="flex items-center gap-6 rounded-lg border border-gray-50 px-3 py-2.5"
        >
          <div className="w-[84px] shrink-0">
            <PriorityBadge level={w.priority} />
          </div>
          <p className="text-14-regular text-gray-700">{w.text}</p>
        </div>
      ))}
    </Card>
  )
}

export function AiCard({
  autoStart,
  escalate,
  retries,
  onAutoStart,
  onEscalate,
}: {
  autoStart: boolean
  escalate: boolean
  retries: number
  onAutoStart: (on: boolean) => void
  onEscalate: (on: boolean) => void
}) {
  return (
    <Card title="AI analysis">
      <ToggleRow
        title="Start analysis automatically after upload"
        note="Recommended. Technicians cannot change results."
        checked={autoStart}
        onChange={onAutoStart}
      />
      <ToggleRow
        title="Escalate failed analysis to admins"
        note={`After ${retries} automatic ${retries === 1 ? 'retry' : 'retries'}.`}
        checked={escalate}
        onChange={onEscalate}
      />
    </Card>
  )
}

const fixed = (value: string) => ({ value, onChange: () => {}, disabled: true })

/**
 * Figma draws session, lock and expiry rules that the contract has no fields for: they are shown
 * as not available. Two-step verification is read-only (the back-end keeps it off).
 */
export function SecurityCard({ twoStep }: { twoStep: boolean }) {
  return (
    <Card title="Security">
      <div className="grid grid-cols-2 items-start gap-x-4 gap-y-3">
        <Select
          label="Session timeout"
          {...fixed('na')}
          options={[{ value: 'na', label: 'Not available' }]}
        />
        <TextInput label="Lock account after" value="Not available" readOnly />
        <Select
          label="Password expiry"
          {...fixed('na')}
          options={[{ value: 'na', label: 'Not available' }]}
        />
        <Select
          label="Minimum password length"
          {...fixed('8')}
          options={[{ value: '8', label: '8 characters' }]}
          helper="Plus mixed case, number and symbol"
        />
      </div>
      <ToggleRow
        title="2-step verification for admins"
        note="Required at every sign-in."
        checked={twoStep}
        disabled
      />
    </Card>
  )
}

export function NotificationsCard({
  email,
  lockedEmail,
  dailySummary,
  summaryAt,
  onLockedEmail,
  onDailySummary,
}: {
  email: string
  lockedEmail: boolean
  dailySummary: boolean
  summaryAt: string
  onLockedEmail: (on: boolean) => void
  onDailySummary: (on: boolean) => void
}) {
  return (
    <Card title="Notifications">
      <ToggleRow
        title="Email me when an account is locked"
        note={`Sent to ${email}`}
        checked={lockedEmail}
        onChange={onLockedEmail}
      />
      <ToggleRow
        title="Daily summary report"
        note={`Sent at ${summaryAt} every day.`}
        checked={dailySummary}
        onChange={onDailySummary}
      />
    </Card>
  )
}
