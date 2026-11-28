import { createBrowserRouter } from 'react-router'

// Real routes (/login, /reception/*, /radiology/*, /doctor/*, /admin/*) are added in Phase 2.
export const router = createBrowserRouter([
  {
    path: '*',
    element: null,
  },
])
