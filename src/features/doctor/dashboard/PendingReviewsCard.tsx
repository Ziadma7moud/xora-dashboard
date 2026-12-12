import { ClipboardList } from 'lucide-react'
import { Link } from 'react-router'
import { aiCompletedAt, type CaseStage, type MyCase } from '@/api'
import { Button, EmptyState, SkeletonList, StatusBadge } from '@/components/ui'
import { TwoLine } from '@/components/ui/TableRowParts'
import type { CardView } from '@/features/shared/dashboard/cardView'
import { DashboardCard } from '@/features/shared/dashboard/DashboardCard'
import { formatTime } from '@/lib/dates'
import { caseBadge, doctorPaths } from '../shared/caseText'

const ROWS = 5
const link = { label: 'Assigned cases', to: doctorPaths.cases }

/** Results to read first, then the X-rays still on their way. */
const ORDER: CaseStage[] = ['ready', 'ai-processing', 'ai-failed', 'no-xray']

type Props = { view: CardView<MyCase[]>; now: number; onRetry: () => void }

/** "Pending reviews" — the X-rays this doctor ordered and their AI stage (Figma 4039:15691). */
export function PendingReviewsCard(props: Props) {
  return (
    <DashboardCard
      icon={ClipboardList}
      title="Pending reviews"
      link={link}
      compact
      className="gap-4"
    >
      <Body {...props} />
    </DashboardCard>
  )
}

function Body({ view, now, onRetry }: Props) {
  if (view.kind === 'loading')
    return <SkeletonList className="flex flex-col gap-3" rows={5} label="Loading reviews…" />
  if (view.kind === 'error') {
    return (
      <EmptyState
        type="error"
        className="w-full"
        title="Could not load reviews"
        description="We could not reach the server. Check your connection and try again."
        action={<Button onClick={onRetry}>Retry</Button>}
      />
    )
  }
  const rows = view.data
    .filter((c) => c.imaging && c.stage !== 'in-review')
    .sort((a, b) => ORDER.indexOf(a.stage) - ORDER.indexOf(b.stage))
    .slice(0, ROWS)
  if (rows.length === 0) {
    return (
      <EmptyState
        className="w-full"
        title="Nothing to review"
        description="X-ray and AI results for your cases will appear here when they are ready."
      />
    )
  }
  return (
    <>
      <ul className="flex flex-col gap-3">
        {rows.map((c) => (
          <ReviewRow key={c.visit.id} item={c} now={now} />
        ))}
      </ul>
      <p className="text-12-regular text-gray-400">
        AI results are decision support only. You make the final clinical decision.
      </p>
    </>
  )
}

/** "Wrist X-ray · AI completed 10:41" and the line under the badge. */
function rowText(c: MyCase, now: number): { detail: string; next: string } {
  if (c.stage === 'ready') {
    const at = aiCompletedAt(c)
    return { detail: `AI completed${at ? ` ${formatTime(at)}` : ''}`, next: 'Review results' }
  }
  if (c.stage === 'ai-processing') {
    const started = c.analysis?.startedAt
    const minutes = started ? Math.max(1, Math.floor((now - Date.parse(started)) / 60_000)) : null
    return { detail: 'analysing', next: minutes ? `Started ${minutes} min ago` : 'Started' }
  }
  if (c.stage === 'ai-failed') return { detail: 'analysis failed', next: 'Review image manually' }
  return {
    detail: `requested ${formatTime(c.imaging!.requestedAt)}`,
    next: 'Waiting for radiology',
  }
}

function ReviewRow({ item, now }: { item: MyCase; now: number }) {
  const { detail, next } = rowText(item, now)
  return (
    <li>
      <Link
        to={doctorPaths.case(item.visit.id, item.stage === 'no-xray' ? '' : 'xray')}
        className="flex items-center justify-between gap-3 rounded-lg border border-gray-50 px-4 py-3 hover:bg-primary-25 focus-visible:outline-3 focus-visible:outline-primary-200"
      >
        <TwoLine
          primary={item.visit.patient.fullName}
          secondary={`${item.imaging!.exam} · ${detail}`}
        />
        <div className="flex shrink-0 flex-col items-end gap-1">
          <StatusBadge status={caseBadge(item)} />
          <p className="text-12-regular whitespace-nowrap text-gray-500">{next}</p>
        </div>
      </Link>
    </li>
  )
}
