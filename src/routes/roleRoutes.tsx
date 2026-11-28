import type { ReactNode } from 'react'
import { Navigate, type RouteObject } from 'react-router'
import { navigation } from '@/config/navigation'
import { roles } from '@/config/roles'
import { ReceptionDashboardPage } from '@/features/reception/dashboard/ReceptionDashboardPage'
import { NotificationsPage } from '@/features/shared/notifications/NotificationsPage'
import { PlaceholderPage } from '@/features/shared/PlaceholderPage'
import { ChangePasswordPage } from '@/features/shared/profile/ChangePasswordPage'
import { EditProfilePage } from '@/features/shared/profile/EditProfilePage'
import { ProfilePage } from '@/features/shared/profile/ProfilePage'
import { AppShell, type RouteHandle } from '@/layouts/AppShell'
import type { Role } from '@/types/domain'
import { RequireRole } from './guards'

/** Built role dashboards; the others keep a placeholder until their Figma page is built. */
const dashboards: Partial<Record<Role, ReactNode>> = {
  receptionist: <ReceptionDashboardPage />,
}

/** Pages identical for every role (Notifications, My Profile, Edit profile, Change password). */
const sharedPages = (role: Role): RouteObject[] => [
  { path: 'notifications', element: <NotificationsPage role={role} /> },
  { path: 'profile', element: <ProfilePage /> },
  {
    path: 'profile/edit',
    element: <EditProfilePage />,
    handle: { breadcrumb: ['My Profile', 'Edit profile'] } satisfies RouteHandle,
  },
  {
    path: 'profile/password',
    element: <ChangePasswordPage />,
    handle: { breadcrumb: ['My Profile', 'Change password'] } satisfies RouteHandle,
  },
]

/**
 * `/reception/*`, `/radiology/*`, `/doctor/*`, `/admin/*`: guard → shell → pages.
 * Each nav item gets a placeholder page until its Figma page is built.
 */
export function roleRoutes(role: Role): RouteObject {
  const base = roles[role].basePath
  const [dashboard, ...sections] = navigation[role]

  return {
    path: base,
    element: <RequireRole role={role} />,
    children: [
      {
        element: <AppShell role={role} />,
        children: [
          {
            index: true,
            element: dashboards[role] ?? <PlaceholderPage title={dashboard!.label} />,
          },
          ...sections.map((item) => ({
            path: item.to.slice(base.length + 1),
            element: <PlaceholderPage title={item.label} />,
          })),
          ...sharedPages(role),
          // Unknown URL inside a role → back to its dashboard.
          { path: '*', element: <Navigate to={base} replace /> },
        ],
      },
    ],
  }
}
