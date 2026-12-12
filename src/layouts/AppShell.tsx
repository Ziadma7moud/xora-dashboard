import { useQuery } from '@tanstack/react-query'
import { useCallback, useState } from 'react'
import { Outlet, useMatches, useNavigate, type Params } from 'react-router'
import { getCurrentUser, queryKeys } from '@/api'
import { AppHeader, Sidebar, Toaster } from '@/components/ui'
import { navigation } from '@/config/navigation'
import { roles } from '@/config/roles'
import { LogoutDialog } from '@/features/shared/LogoutDialog'
import { useNotifications } from '@/features/shared/notifications/useNotifications'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { useAuthStore } from '@/store/authStore'
import { useCrumbStore } from '@/store/crumbStore'
import type { Role } from '@/types/domain'
import { HeaderOverlays, type OpenOverlay } from './HeaderOverlays'
import type { ShellContext } from './shellContext'

/**
 * Optional route `handle`: detail and form pages show a breadcrumb instead of the search field.
 * A function builds it from the URL and the labels pages registered for their ids,
 * e.g. "Imaging Requests / ER-2026-00418".
 */
export type RouteHandle = {
  breadcrumb?: string[] | ((params: Params, labels: Record<string, string>) => string[])
}

const SESSION_CHECK_MS = 60_000

/** Sidebar + App Header + scrolling content area (Figma 4039:15691). Same shell for every role. */
export function AppShell({ role }: { role: Role }) {
  const userId = useAuthStore((s) => s.session?.userId) ?? ''
  const [open, setOpen] = useState<OpenOverlay>(null)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [search, setSearch] = useState('')
  const online = useOnlineStatus()
  const matches = useMatches()
  const navigate = useNavigate()
  const labels = useCrumbStore((s) => s.labels)
  const { searchPath } = roles[role]
  const breadcrumb = [...matches]
    .reverse()
    .map((m) => {
      const crumb = (m.handle as RouteHandle | undefined)?.breadcrumb
      return typeof crumb === 'function' ? crumb(m.params, labels) : crumb
    })
    .find(Boolean)

  const user = useQuery({
    queryKey: queryKeys.me(userId),
    queryFn: getCurrentUser,
    enabled: !!userId,
    // Keeps the session alive while somebody is at the screen, and notices when it has ended.
    refetchInterval: SESSION_CHECK_MS,
    refetchIntervalInBackground: true,
  })
  const { unread } = useNotifications()

  const toggle = (overlay: Exclude<OpenOverlay, null>) =>
    setOpen((o) => (o === overlay ? null : overlay))
  const close = useCallback(() => setOpen(null), [])

  return (
    <div className="flex h-screen overflow-hidden bg-gray-25">
      <Sidebar items={navigation[role]} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          breadcrumb={breadcrumb}
          searchPlaceholder={roles[role].searchPlaceholder}
          searchValue={search}
          onSearchChange={setSearch}
          onSearchFocus={searchPath ? () => navigate(searchPath) : undefined}
          notificationCount={unread}
          notificationsOpen={open === 'notifications'}
          onNotificationsClick={() => toggle('notifications')}
          user={{ name: user.data?.name ?? '', title: user.data ? roles[role].jobTitle : '' }}
          accountMenuOpen={open === 'account'}
          onAccountMenuClick={() => toggle('account')}
          offline={!online}
        >
          <HeaderOverlays
            role={role}
            user={user.data}
            open={open}
            onClose={close}
            onLogout={() => setLogoutOpen(true)}
          />
        </AppHeader>
        <main className="min-h-0 flex-1 overflow-y-auto p-6">
          <Outlet context={{ openLogout: () => setLogoutOpen(true) } satisfies ShellContext} />
        </main>
      </div>
      <LogoutDialog open={logoutOpen} onClose={() => setLogoutOpen(false)} />
      <Toaster />
    </div>
  )
}
