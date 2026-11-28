import { cn } from '@/lib/cn'

export type TabItem<T extends string = string> = { value: T; label: string; disabled?: boolean }

type TabsProps<T extends string> = {
  items: TabItem<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}

/** Row of tabs with a gray/50 bottom border (Figma "Tab": Default / Hover / Active / Disabled). */
export function Tabs<T extends string>({ items, value, onChange, className }: TabsProps<T>) {
  return (
    <div role="tablist" className={cn('flex border-b border-gray-50', className)}>
      {items.map((item) => (
        <Tab
          key={item.value}
          label={item.label}
          active={item.value === value}
          disabled={item.disabled}
          onClick={() => onChange(item.value)}
        />
      ))}
    </div>
  )
}

type TabProps = { label: string; active?: boolean; disabled?: boolean; onClick?: () => void }

export function Tab({ label, active, disabled, onClick }: TabProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        '-mb-px cursor-pointer border-b-2 px-4 py-2.5 whitespace-nowrap transition-colors',
        'focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary-200',
        active
          ? 'border-primary-500 text-14-semibold text-primary-600'
          : 'border-transparent text-14-medium text-gray-500 hover:bg-primary-25 hover:text-gray-800',
        'disabled:cursor-not-allowed disabled:bg-transparent disabled:text-gray-300',
      )}
    >
      {label}
    </button>
  )
}
