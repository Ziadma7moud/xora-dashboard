import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type PaginationProps = {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  /** Noun in "Showing 1–4 of 48 patients". */
  itemLabel?: string
  className?: string
}

type PageToken = number | 'gap-start' | 'gap-end'

/** Page list as drawn in Figma: 1 2 3 … 12 / 1 … 4 5 6 … 12 / 1 … 10 11 12. */
function pageTokens(page: number, count: number): PageToken[] {
  if (count <= 5) return Array.from({ length: count }, (_, i) => i + 1)
  if (page <= 2) return [1, 2, 3, 'gap-end', count]
  if (page >= count - 1) return [1, 'gap-start', count - 2, count - 1, count]
  const middle = [page - 1, page, page + 1]
  const tokens: PageToken[] = [1]
  if (middle[0]! > 2) tokens.push('gap-start')
  tokens.push(...middle.filter((p) => p > 1 && p < count))
  if (middle[2]! < count - 1) tokens.push('gap-end')
  tokens.push(count)
  return tokens
}

function PageButton({
  children,
  current,
  disabled,
  onClick,
  label,
}: {
  children: ReactNode
  current?: boolean
  disabled?: boolean
  onClick?: () => void
  label?: string
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={current ? 'page' : undefined}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex size-8 cursor-pointer items-center justify-center rounded-md text-14-medium transition-colors',
        'focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary-200',
        current ? 'bg-primary-500 text-primary-25' : 'text-gray-700 hover:bg-gray-50',
        'disabled:cursor-not-allowed disabled:bg-transparent disabled:text-gray-200',
      )}
    >
      {children}
    </button>
  )
}

/** Table footer (Figma "Pagination"). First/last disable the unavailable arrow. */
export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  itemLabel = 'items',
  className,
}: PaginationProps) {
  const count = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  return (
    <nav aria-label="Pagination" className={cn('flex h-14 items-center gap-1 px-4', className)}>
      <p className="min-w-0 flex-1 text-14-regular text-gray-500">
        Showing {from}–{to} of {total} {itemLabel}
      </p>
      <PageButton label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        <ChevronLeft className="size-4" aria-hidden />
      </PageButton>
      {pageTokens(page, count).map((token) =>
        typeof token === 'number' ? (
          <PageButton key={token} current={token === page} onClick={() => onPageChange(token)}>
            {token}
          </PageButton>
        ) : (
          <span
            key={token}
            className="flex size-8 items-center justify-center text-14-medium text-gray-700"
          >
            …
          </span>
        ),
      )}
      <PageButton label="Next page" disabled={page >= count} onClick={() => onPageChange(page + 1)}>
        <ChevronRight className="size-4" aria-hidden />
      </PageButton>
    </nav>
  )
}
