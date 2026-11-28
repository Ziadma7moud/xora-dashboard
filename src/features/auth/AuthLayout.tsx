import type { ReactNode } from 'react'
import kneeXray from '@/assets/login-knee-xray.png'
import xoraLogo from '@/assets/xora-logo-wordmark.png'
import { cn } from '@/lib/cn'

/**
 * Shared frame of every auth screen (Figma "login", "Forgot password", "Reset password"):
 * fixed 608px brand panel on the left, the form card centered in the remaining space.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-25">
      <BrandPanel />
      <main className="flex min-w-0 flex-1 items-center justify-center px-8 py-10">{children}</main>
    </div>
  )
}

/** A 1024px-high box (the Figma frame height) centered in the panel. */
const frame = 'absolute inset-x-0 top-1/2 h-[1024px] -translate-y-1/2'

/**
 * Left panel. The logo and tagline keep their 1024px-frame positions and stay vertically centered;
 * the knee X-ray is anchored to the bottom edge (17px below it, as in Figma) so it always fills the panel.
 */
function BrandPanel() {
  return (
    <aside
      className="sticky top-0 h-screen w-[608px] shrink-0 overflow-hidden bg-primary-600"
      aria-hidden
    >
      {/* Same stacking as Figma: logo, knee X-ray, divider + tagline. */}
      <div className={frame}>
        <img
          src={xoraLogo}
          alt=""
          className="absolute top-[249px] left-1/2 h-[229px] w-[410px] -translate-x-1/2 object-cover"
        />
      </div>
      <img
        src={kneeXray}
        alt=""
        className="absolute bottom-[-17px] left-[-22px] h-[727px] w-[459px] object-cover object-left opacity-25"
      />
      <div className={frame}>
        <div className="absolute top-[458px] left-1/2 h-0.5 w-[220px] -translate-x-1/2 rounded-xl bg-gray-25 blur-[2.5px]" />
        <div className="absolute top-[492px] left-1/2 flex w-[402px] -translate-x-1/2 flex-col items-center gap-3 text-center">
          <p className="text-32-semibold text-gray-25">Smarter Emergency Care</p>
          <p className="text-28-semibold text-primary-50">for a Healthier Tomorrow</p>
        </div>
      </div>
    </aside>
  )
}

/**
 * The form card. Padding per Figma: forms 115px top/bottom; the reset form keeps 115px on top
 * but 91px under its button; centered results ("Password updated") use 171px.
 */
const cardPadding = {
  form: 'py-[115px]',
  'reset-form': 'pt-[115px] pb-[91px]',
  result: 'py-[171px]',
} as const

export function AuthCard({
  children,
  layout = 'form',
}: {
  children: ReactNode
  layout?: keyof typeof cardPadding
}) {
  return (
    <section
      className={cn(
        'flex w-[592px] max-w-full flex-col rounded-xl bg-gray-25 px-8 shadow-card-raised',
        cardPadding[layout],
      )}
    >
      {children}
    </section>
  )
}

type AuthHeadingProps = {
  title: string
  /** Login uses 32/bold; the password screens use 32/semibold. */
  bold?: boolean
  children?: ReactNode
}

export function AuthHeading({ title, bold = false, children }: AuthHeadingProps) {
  return (
    <header className="flex flex-col gap-2">
      <h1 className={cn(bold ? 'text-32-bold' : 'text-32-semibold', 'text-primary-600')}>
        {title}
      </h1>
      {children}
    </header>
  )
}

/**
 * Space between the heading and the form. With a banner the gaps are 24px above and below it;
 * without one the form sits `gap` px under the heading (48 on login/reset, 24 on forgot password).
 */
export function AuthBannerSlot({ banner, gap }: { banner?: ReactNode; gap: 24 | 48 }) {
  if (banner) return <div className="py-6">{banner}</div>
  return <div className={gap === 48 ? 'h-12' : 'h-6'} />
}
