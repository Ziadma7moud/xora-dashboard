import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import {
  Button,
  EmptyState,
  ImagingHistoryHeader,
  ImagingHistoryRow,
  SkeletonRow,
} from '@/components/ui'
import type { HistoryEntry } from '@/api'
import { formatDayTime } from '@/lib/dates'
import { examSummary, radiologyPaths } from '../shared/requestText'
import { historyFiles, STATE_BADGE } from './historyText'
import type { HistoryView } from './useImagingHistory'

type Props = {
  view: HistoryView
  search: string
  onRetry: () => void
  onClearSearch: () => void
  onShowAll: () => void
}

/** Header + an empty, no-results or error message, centred under it. */
function WithHeader({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="w-full">
        <ImagingHistoryHeader />
      </div>
      {children}
    </div>
  )
}

/** Table body for every list state (Figma 4035:13494 and its states). */
export function HistoryTable({ view, ...props }: Props) {
  if (view.kind === 'loading') {
    return (
      <div role="status" className="flex flex-col gap-3">
        <p className="text-14-regular text-gray-500">Loading history…</p>
        <ImagingHistoryHeader />
        <div>
          {Array.from({ length: 7 }, (_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      </div>
    )
  }
  if (view.kind === 'error') {
    return (
      <WithHeader>
        <EmptyState
          type="error"
          className="py-18"
          title="Could not load imaging history"
          description="We could not reach the server. Check your connection and try again."
          action={<Button onClick={props.onRetry}>Retry</Button>}
        />
      </WithHeader>
    )
  }
  const { rows, counts } = view.data
  if (rows.length === 0) {
    return (
      <WithHeader>
        <NoRows hasUploads={counts.all > 0} {...props} />
      </WithHeader>
    )
  }
  return <Rows rows={rows} />
}

function NoRows({
  hasUploads,
  search,
  onClearSearch,
  onShowAll,
}: Omit<Props, 'view' | 'onRetry'> & { hasUploads: boolean }) {
  // Only the empty date is drawn in Figma; a search or chip with no match is not.
  if (hasUploads && search) {
    return (
      <EmptyState
        type="no-results"
        className="py-18"
        title={`No uploads match “${search}”`}
        description="Check the patient name or visit ID, or clear the search."
        action={
          <Button variant="neutral" onClick={onClearSearch}>
            Clear search
          </Button>
        }
      />
    )
  }
  if (hasUploads) {
    return (
      <EmptyState
        type="no-results"
        className="py-18"
        title="No uploads match this filter"
        action={
          <Button variant="neutral" onClick={onShowAll}>
            Show all uploads
          </Button>
        }
      />
    )
  }
  return (
    <EmptyState
      className="py-18"
      title="No uploads for this date"
      description="X-rays you upload will be listed here with their AI analysis status."
    />
  )
}

function Rows({ rows }: { rows: HistoryEntry[] }) {
  const navigate = useNavigate()
  return (
    <div role="table" aria-label="Imaging history" className="flex flex-col gap-3">
      <ImagingHistoryHeader />
      <div>
        {rows.map((r) => (
          <ImagingHistoryRow
            key={r.id}
            date={formatDayTime(r.uploadedAt)}
            patient={r.patient.fullName}
            visit={r.visitCode}
            exam={examSummary(r)}
            files={historyFiles(r)}
            status={STATE_BADGE[r.state]}
            onView={() => navigate(radiologyPaths.aiStatus(r.id))}
          />
        ))}
      </div>
    </div>
  )
}
