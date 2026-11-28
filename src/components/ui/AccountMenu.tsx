import { Check, Lock, LogOut, User } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Avatar } from './Avatar'

type AccountMenuItemProps = {
  icon: ReactNode
  label: string
  selected?: boolean
  disabled?: boolean
  onClick?: () => void
}

/** Row in the account menu (Figma "Account Menu Item"). */
export function AccountMenuItem({
  icon,
  label,
  selected,
  disabled,
  onClick,
}: AccountMenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      aria-current={selected ? 'page' : undefined}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left transition-colors [&>svg:first-child]:size-5',
        'focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary-200',
        selected
          ? 'bg-primary-50 text-14-semibold text-primary-700'
          : 'text-14-medium text-gray-800 hover:bg-primary-25 [&>svg:first-child]:text-gray-500',
        'disabled:cursor-not-allowed disabled:bg-transparent disabled:text-gray-300',
      )}
    >
      {icon}
      <span className="min-w-0 flex-1">{label}</span>
      {selected && <Check className="size-4 text-primary-700" aria-hidden />}
    </button>
  )
}

export type AccountMenuPage = 'profile' | 'password' | null

type AccountMenuProps = {
  name: string
  email: string
  roleLabel: string
  /** Current page shows the Selected state (Figma "Current page"). */
  current?: AccountMenuPage
  onProfile?: () => void
  onChangePassword?: () => void
  onLogout?: () => void
  className?: string
}

/** Dropdown opened from the user trigger (Figma "Account Menu v2"). */
export function AccountMenu({
  name,
  email,
  roleLabel,
  current = null,
  onProfile,
  onChangePassword,
  onLogout,
  className,
}: AccountMenuProps) {
  return (
    <div
      role="menu"
      className={cn(
        'flex w-72 flex-col gap-0.5 rounded-xl border border-gray-50 bg-gray-25 p-1',
        className,
      )}
    >
      <div className="flex items-center gap-3 p-3">
        <Avatar name={name} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="truncate text-14-semibold text-gray-800">{name}</p>
          <p className="truncate text-12-regular text-gray-500">{email}</p>
          <p className="text-12-medium text-primary-700">{roleLabel}</p>
        </div>
      </div>
      <div className="h-px bg-gray-50" />
      <AccountMenuItem
        icon={<User />}
        label="My Profile"
        selected={current === 'profile'}
        onClick={onProfile}
      />
      <AccountMenuItem
        icon={<Lock />}
        label="Change Password"
        selected={current === 'password'}
        onClick={onChangePassword}
      />
      <div className="h-px bg-gray-50" />
      <AccountMenuItem icon={<LogOut />} label="Log out" onClick={onLogout} />
    </div>
  )
}
