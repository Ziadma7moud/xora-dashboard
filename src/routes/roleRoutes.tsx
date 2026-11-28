import { Navigate, type RouteObject } from 'react-router'
import { navigation } from '@/config/navigation'
import { roles } from '@/config/roles'
import { PlaceholderPage } from '@/features/shared/PlaceholderPage'
import { AppShell } from '@/layouts/AppShell'
import type { Role } from '@/types/domain'
import { RequireRole } from './guards'

/** Shared account pages mounted under every role (built in Phase 4). */
const sharedPages = [
  { path: 'notifications', title: 'Notifications' },
  { path: 'profile', title: 'My Profile' },
  { path: 'profile/edit', title: 'Edit Profile' },
  { path: 'profile/password', title: 'Change Password' },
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
          { index: true, element: <PlaceholderPage title={dashboard!.label} /> },
          ...sections.map((item) => ({
            path: item.to.slice(base.length + 1),
            element: <PlaceholderPage title={item.label} />,
          })),
          ...sharedPages.map((page) => ({ path: page.path, element: <PlaceholderPage title={page.title} /> })),
          // Unknown URL inside a role → back to its dashboard.
          { path: '*', element: <Navigate to={base} replace /> },
        ],
      },
    ],
  }
}
