import { Navigate, Outlet } from 'react-router'
import { dashboardPath } from '@/config/roles'
import { useAuthStore } from '@/store/authStore'
import type { Role } from '@/types/domain'

/** Only the given role may open these routes; others go to their own dashboard, guests to /login. */
export function RequireRole({ role }: { role: Role }) {
  const session = useAuthStore((s) => s.session)
  if (!session) return <Navigate to="/login" replace />
  if (session.role !== role) return <Navigate to={dashboardPath(session.role)} replace />
  return <Outlet />
}

/** Public pages (login, password reset): a signed-in user is sent to their dashboard. */
export function GuestOnly() {
  const session = useAuthStore((s) => s.session)
  if (session) return <Navigate to={dashboardPath(session.role)} replace />
  return <Outlet />
}

/** `/` and unknown URLs: dashboard when signed in, otherwise /login. */
export function HomeRedirect() {
  const session = useAuthStore((s) => s.session)
  return <Navigate to={session ? dashboardPath(session.role) : '/login'} replace />
}
