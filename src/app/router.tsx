import { createBrowserRouter, type RouteObject } from 'react-router'
import { LoginPage } from '@/features/auth/LoginPage'
import { GuestOnly, HomeRedirect } from '@/routes/guards'
import { roleRoutes } from '@/routes/roleRoutes'

// Dev-only component catalogue; tree-shaken out of production builds.
const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/dev/components',
        lazy: async () => ({ Component: (await import('@/features/dev/ComponentsPage')).ComponentsPage }),
      },
    ]
  : []

export const router = createBrowserRouter([
  ...devRoutes,
  {
    element: <GuestOnly />,
    // /forgot-password and /reset-password are added with the auth pages in Phase 3.
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  roleRoutes('receptionist'),
  roleRoutes('radiology'),
  roleRoutes('doctor'),
  roleRoutes('admin'),
  { path: '*', element: <HomeRedirect /> },
])
