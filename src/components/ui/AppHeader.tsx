import { CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { NotificationBell } from './NotificationBell'
import { TextInput } from './TextInput'
import { UserMenuTrigger } from './UserMenuTrigger'

type AppHeaderProps = {
  /** Search pages show the search field; detail and form pages show a breadcrumb. */
  breadcrumb?: string[]
  searchPlaceholder?: string
  searchValue?: string
  onSearchChange?: (value: string) => void
  /** Focusing the field opens a dedicated search page instead of filtering in place. */
  onSearchFocus?: () => void
  notificationCount?: number
  notificationsOpen?: boolean
  onNotificationsClick?: () => void
  user: { name: string; title: string }
  accountMenuOpen?: boolean
  onAccountMenuClick?: () => void
  /** Shows the "Offline — changes will not be saved" pill (Figma Dashboard / Offline 2479:22788). */
  offline?: boolean
  /** Slot for header overlays (notification panel, account menu), positioned by the caller. */
  children?: ReactNode
  className?: string
}

/** Top header for every role (Figma "App Header v5": Type=Search / Type=Breadcrumb). */
export function AppHeader({
  breadcrumb,
  searchPlaceholder = 'Search',
  searchValue,
  onSearchChange,
  onSearchFocus,
  notificationCount = 0,
  notificationsOpen,
  onNotificationsClick,
  user,
  accountMenuOpen,
  onAccountMenuClick,
  offline,
  children,
  className,
}: AppHeaderProps) {
  return (
    <header
      className={cn(
        'relative flex justify-between gap-6 border-b border-gray-100 bg-gray-25 p-6',
        breadcrumb ? 'items-center' : 'items-end',
        className,
      )}
    >
      {breadcrumb ? (
        <nav
          aria-label="Breadcrumb"
          className="min-w-0 flex-1 text-16-medium whitespace-pre text-gray-500"
        >
          {breadcrumb.join('  /  ')}
        </nav>
      ) : (
        <TextInput
          type="search"
          aria-label={searchPlaceholder}
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange?.(e.target.value)}
          onFocus={onSearchFocus}
          className="w-[528px] min-w-0"
          fieldClassName="border-gray-300"
        />
      )}
      <div className="flex h-14 shrink-0 items-center gap-6">
        {offline && (
          <span
            role="status"
            className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-warning-400 bg-warning-100 px-2.5 text-12-semibold whitespace-nowrap text-warning-800"
          >
            <CircleAlert className="size-4" aria-hidden />
            Offline — changes will not be saved
          </span>
        )}
        <div className="flex items-center border-r border-gray-100 pr-4">
          <NotificationBell
            data-overlay-trigger="notifications"
            count={notificationCount}
            open={notificationsOpen}
            onClick={onNotificationsClick}
          />
        </div>
        <UserMenuTrigger
          data-overlay-trigger="account"
          name={user.name}
          title={user.title}
          open={accountMenuOpen}
          onClick={onAccountMenuClick}
        />
      </div>
      {children}
    </header>
  )
}
