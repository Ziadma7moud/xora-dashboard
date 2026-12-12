import { Button, Switch } from '@/components/ui'
import { cn } from '@/lib/cn'

type SwitchProps = {
  /** What the switch shows now (may differ from the saved status until Save). */
  checked: boolean
  changed: boolean
  onChange: (checked: boolean) => void
}

/** "Account active" row of Role & access (Figma 4049:26158, pending 4262:42926). */
export function AccountActiveSwitch({ checked, changed, onChange }: SwitchProps) {
  const helper = changed
    ? `Pending: this account will become ${checked ? 'Active' : 'Inactive'} when you click Save changes.`
    : checked
      ? 'Pending until you click Save changes. Inactive accounts cannot sign in.'
      : 'Inactive accounts cannot sign in.'
  return (
    <div className="flex items-center justify-between gap-6 rounded-lg border border-gray-50 bg-gray-25 px-4 py-3">
      <div className="flex flex-col gap-1">
        <p id="account-active" className="text-14-semibold text-gray-800">
          Account active
        </p>
        <p className="text-12-regular text-gray-500">{helper}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-labelledby="account-active" />
    </div>
  )
}

/** The red "Deactivate account" card (Figma 4049:26158; already inactive 4262:43257). */
export function DeactivateCard({
  inactive,
  onDeactivate,
}: {
  inactive: boolean
  onDeactivate: () => void
}) {
  return (
    <section
      className={cn(
        'flex items-center justify-between gap-6 rounded-xl border border-error-200 bg-gray-25 px-6 py-4',
      )}
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-14-semibold text-error-500">Deactivate account</h2>
        <p className="text-14-regular text-gray-600">
          {inactive
            ? 'This account is already Inactive.'
            : 'Immediate action: takes effect after you confirm. The account becomes Inactive. Records and history are kept.'}
        </p>
      </div>
      <Button variant="destructive" disabled={inactive} onClick={onDeactivate}>
        Deactivate
      </Button>
    </section>
  )
}
