import { NavLink } from 'react-router'
import boneLogo from '@/assets/bone-logo.png'
import sidebarCurve from '@/assets/sidebar-curve.svg'
import { cn } from '@/lib/cn'
import type { NavEntry } from '@/config/navigation'

/** The crossed-bones mark, cropped from the Figma bitmap exactly as in the logo tile. */
function BoneMark({ className }: { className?: string }) {
  return (
    <div className={cn('overflow-hidden', className)} aria-hidden>
      <img
        src={boneLogo}
        alt=""
        className="absolute top-[-36.01%] left-[-37.84%] h-[174.93%] w-[342.84%] max-w-none"
      />
    </div>
  )
}

type SidebarProps = {
  items: NavEntry[]
  /** Path that is highlighted. Defaults to router matching; pass `null` for "Active=None" pages. */
  activePath?: string | null
  className?: string
}

/** Role sidebar, 308px, primary/600 (Figma "Sidebar v5" / "sidebar"). Fills its parent's height. */
export function Sidebar({ items, activePath, className }: SidebarProps) {
  const rootPaths = new Set(items.map((i) => i.to).filter((to) => to.split('/').length === 2))

  return (
    <aside
      className={cn(
        'relative flex h-full w-[308px] shrink-0 flex-col overflow-hidden bg-primary-600',
        className,
      )}
    >
      {/* Decorative bones and curve (bottom-anchored so they stay put at any height). */}
      <BoneMark className="pointer-events-none absolute bottom-[163px] left-[181px] h-[199px] w-[180px] opacity-5" />
      <BoneMark className="pointer-events-none absolute -bottom-11 left-[-55px] h-[199px] w-[180px] opacity-5" />
      <img
        src={sidebarCurve}
        alt=""
        aria-hidden
        className="pointer-events-none absolute -bottom-11 left-[68px] h-[224px] w-[265px] max-w-none"
      />

      <div className="relative flex items-center gap-3 px-6 pt-7">
        <div className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-primary-400 bg-primary-500/50 shadow-logo">
          <BoneMark className="relative h-[46px] w-[42px]" />
        </div>
        <div className="flex h-16 w-[162px] flex-col text-gray-25">
          <p className="text-28-bold">XORA</p>
          <p className="text-14-regular">Emergency Department</p>
        </div>
      </div>

      <div className="relative mx-auto mt-6 flex w-[190px] flex-col" aria-hidden>
        <div className="h-px rounded-[14px] bg-primary-400/65" />
        <div className="h-1 rounded-[14px] bg-primary-400/15 blur-[3px]" />
      </div>

      <nav aria-label="Main" className="relative mx-auto mt-6 flex w-[260px] flex-col gap-2">
        {items.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={rootPaths.has(to)}
            className={({ isActive }) => {
              const active = activePath === undefined ? isActive : activePath === to
              return cn(
                'flex h-14 items-center gap-3 rounded-xl px-3 text-20-medium text-primary-25 transition-colors',
                'focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary-200',
                active ? 'bg-primary-500' : 'hover:bg-primary-500/50',
              )
            }}
          >
            <span className="flex size-6 shrink-0 items-center justify-center">
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1 truncate">{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
