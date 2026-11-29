import { ArrowRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'

type DashboardCardProps = {
  icon: LucideIcon
  title: string
  /** Text link on the right of the header, e.g. "View all" (an arrow icon follows the label). */
  link?: { label: string; to: string }
  /**
   * v5 dashboards (Radiology 4030:9322): 20px icon and a plain text link, so the header is 32px
   * high. The Receptionist cards use an 18px icon and a 48px button-sized link.
   */
  compact?: boolean
  className?: string
  children?: ReactNode
}

/** Bordered dashboard card with an icon tile + 20/semibold title (Figma "Recent registrations", "Priority queue"…). */
export function DashboardCard({
  icon: Icon,
  title,
  link,
  compact,
  className,
  children,
}: DashboardCardProps) {
  return (
    <section
      className={cn('flex flex-col rounded-xl border border-gray-100 bg-gray-25 p-6', className)}
    >
      <CardHeader icon={Icon} title={title} link={link} compact={compact} />
      {children}
    </section>
  )
}

export function CardHeader({
  icon: Icon,
  title,
  link,
  compact,
}: Pick<DashboardCardProps, 'icon' | 'title' | 'link' | 'compact'>) {
  return (
    <div className="flex min-h-8 items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-primary-50 text-primary-600">
          <Icon className={compact ? 'size-5' : 'size-[18px]'} aria-hidden />
        </span>
        <h2 className="truncate text-20-semibold text-gray-800">{title}</h2>
      </div>
      {link && (
        <Link
          to={link.to}
          className={cn(
            'flex shrink-0 items-center text-16-semibold whitespace-nowrap text-primary-500',
            compact ? 'rounded hover:underline' : 'h-12 rounded-lg px-4 hover:bg-primary-50',
          )}
        >
          {link.label}
          {/* Figma draws a text arrow; the bundled Inter subsets have no U+2192, so use the matching icon. */}
          <ArrowRight className="ml-1.5 size-4" aria-hidden />
        </Link>
      )}
    </div>
  )
}

/** "Ready for the doctor (4)" style sub-heading with a count chip. */
export function SectionLabel({ label, count }: { label: string; count?: number }) {
  return (
    <div className="flex items-center gap-2 pt-0.5">
      <p className="text-14-semibold text-gray-500">{label}</p>
      {count !== undefined && (
        <span className="rounded-full bg-primary-50 px-2 py-px text-12-semibold text-primary-700">
          {count}
        </span>
      )}
    </div>
  )
}
