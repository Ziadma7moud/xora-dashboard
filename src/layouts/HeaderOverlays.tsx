import { useCallback, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { AccountMenu, type AccountMenuPage } from '@/components/ui'
import { roles } from '@/config/roles'
import { NotificationsPanel } from '@/features/shared/notifications/NotificationsPanel'
import { useClickOutside } from '@/hooks/useClickOutside'
import type { Role } from '@/types/domain'
import type { Staff } from '@/types/models'

export type OpenOverlay = 'notifications' | 'account' | null

type HeaderOverlaysProps = {
  role: Role
  user: Staff | undefined
  open: OpenOverlay
  onClose: () => void
  onLogout: () => void
}

/** Notifications panel and account menu under the header (Figma "Prototype overlays"). */
export function HeaderOverlays({ role, user, open, onClose, onLogout }: HeaderOverlaysProps) {
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const base = roles[role].basePath
  useClickOutside(ref, onClose, open !== null, '[data-overlay-trigger]')

  const go = useCallback(
    (path: string) => {
      onClose()
      navigate(path)
    },
    [navigate, onClose],
  )

  const current: AccountMenuPage = pathname.endsWith('/profile/password')
    ? 'password'
    : pathname.endsWith('/profile')
      ? 'profile'
      : null

  if (!open) return null
  return (
    // `contents`: the wrapper must not take a slot in the header's flex row.
    <div ref={ref} className="contents">
      {open === 'notifications' && (
        <NotificationsPanel
          role={role}
          onViewAll={() => go(`${base}/notifications`)}
          className="absolute top-[92px] right-[174px] z-30"
        />
      )}
      {open === 'account' && user && (
        <AccountMenu
          className="absolute top-[92px] right-6 z-30 shadow-cardshadow"
          name={user.name}
          email={user.email}
          roleLabel={roles[role].label}
          current={current}
          onProfile={() => go(`${base}/profile`)}
          onChangePassword={() => go(`${base}/profile/password`)}
          onLogout={() => {
            onClose()
            onLogout()
          }}
        />
      )}
    </div>
  )
}
