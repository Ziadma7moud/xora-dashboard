import { useState } from 'react'
import { Select, TextInput } from '@/components/ui'
import type { SecurityDraft } from './securityDraft'
import { Card, ToggleRow } from './SettingsCards'

const duration = (minutes: number) => {
  if (minutes % 1440 === 0) return `${minutes / 1440} day${minutes === 1440 ? '' : 's'}`
  if (minutes % 60 === 0) return `${minutes / 60} hour${minutes === 60 ? '' : 's'}`
  return `${minutes} minutes`
}
const expiry = (days: number) => (days === 0 ? 'Never' : `Every ${days} days`)

/** The usual choices, plus the saved value when it is another one. */
const choices = (usual: number[], current: number, label: (n: number) => string) =>
  (usual.includes(current) ? usual : [...usual, current].sort((a, b) => a - b)).map((n) => ({
    value: String(n),
    label: label(n),
  }))

type Props = {
  draft: SecurityDraft
  /** Message under "Lock account after". */
  error?: string
  /** Two-step verification is read-only (the back-end keeps it off). */
  twoStep: boolean
  onChange: <K extends keyof SecurityDraft>(key: K, value: SecurityDraft[K]) => void
}

/** Figma "Security" (4053:29304). "Lock duration" is not drawn: the back-end needs it. */
export function SecurityCard({ draft, error, twoStep, onChange }: Props) {
  const [typing, setTyping] = useState(false)
  const attempts = draft.lockoutThreshold
  return (
    <Card title="Security">
      <div className="grid grid-cols-2 items-start gap-x-4 gap-y-3">
        <Select
          label="Session timeout"
          value={String(draft.sessionTimeoutMinutes)}
          onChange={(v) => onChange('sessionTimeoutMinutes', Number(v))}
          options={choices([15, 30, 60, 240, 480], draft.sessionTimeoutMinutes, duration)}
        />
        <TextInput
          label="Lock account after"
          inputMode="numeric"
          value={typing ? attempts : `${attempts} attempts`}
          error={error}
          onFocus={() => setTyping(true)}
          onBlur={() => setTyping(false)}
          onChange={(e) => onChange('lockoutThreshold', e.target.value.replace(/\D/g, ''))}
        />
        <Select
          label="Password expiry"
          value={String(draft.passwordExpiryDays)}
          onChange={(v) => onChange('passwordExpiryDays', Number(v))}
          options={choices([0, 30, 60, 90, 180], draft.passwordExpiryDays, expiry)}
        />
        <Select
          label="Minimum password length"
          value="8"
          disabled
          options={[{ value: '8', label: '8 characters' }]}
          helper="Plus mixed case, number and symbol"
        />
        <Select
          label="Lock duration"
          value={String(draft.lockoutMinutes)}
          onChange={(v) => onChange('lockoutMinutes', Number(v))}
          options={choices([5, 15, 30, 60, 1440], draft.lockoutMinutes, duration)}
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
