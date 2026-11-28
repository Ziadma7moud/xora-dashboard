import { createBrowserRouter, type RouteObject } from 'react-router'

// Dev-only component catalogue; tree-shaken out of production builds.
const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/dev/components',
        lazy: async () => ({ Component: (await import('@/features/dev/ComponentsPage')).ComponentsPage }),
      },
    ]
  : []

// Real routes (/login, /reception/*, /radiology/*, /doctor/*, /admin/*) are added in Phase 2.
export const router = createBrowserRouter([
  ...devRoutes,
  {
    path: '*',
    element: null,
  },
])
