import { createBrowserRouter, type RouteObject } from 'react-router'
import { AcceptInvitePage } from '@/features/auth/AcceptInvitePage'
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { ResetPasswordPage } from '@/features/auth/ResetPasswordPage'
import { GuestOnly, HomeRedirect } from '@/routes/guards'
import { roleRoutes } from '@/routes/roleRoutes'

// Dev-only component catalogue; tree-shaken out of production builds.
const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/dev/components',
        lazy: async () => ({
          Component: (await import('@/features/dev/ComponentsPage')).ComponentsPage,
        }),
      },
    ]
  : []

export const router = createBrowserRouter([
  ...devRoutes,
  // Open also when somebody is signed in: the invite is for another person.
  { path: '/accept-invite', element: <AcceptInvitePage /> },
  {
    element: <GuestOnly />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
    ],
  },
  roleRoutes('receptionist'),
  roleRoutes('radiographer'),
  roleRoutes('doctor'),
  roleRoutes('admin'),
  { path: '*', element: <HomeRedirect /> },
])
