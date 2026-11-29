import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import {
  Button,
  EmptyState,
  ImagingRequestHeader,
  ImagingRequestRow,
  SkeletonRow,
} from '@/components/ui'
import type { ImagingFilter, ImagingRequestList } from '@/api'
import {
  actionLabel,
  examName,
  requestedAtText,
  requestPath,
  viewsText,
  visitLine,
} from '../shared/requestText'
import type { RequestsView } from './useImagingRequests'

type Props = {
  view: RequestsView
  search: string
  filter: ImagingFilter
  onRetry: () => void
  onClearSearch: () => void
  onShowAll: () => void
}

/** Header + an empty, no-results or error message, centred under it. */
function WithHeader({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="w-full">
        <ImagingRequestHeader />
      </div>
      {children}
    </div>
  )
}

/** Table body for every list state (Figma 4032:10040 and its states). */
export function RequestsTable({ view, ...props }: Props) {
  if (view.kind === 'loading') {
    return (
      <div role="status" className="flex flex-col gap-3">
        <span className="sr-only">Loading requests…</span>
        <ImagingRequestHeader />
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
          className="py-16"
          title="Could not load imaging requests"
          description="We could not reach the server. Check your connection and try again."
          action={<Button onClick={props.onRetry}>Retry</Button>}
        />
      </WithHeader>
    )
  }
  if (view.data.rows.length === 0) {
    return (
      <WithHeader>
        <NoRows data={view.data} {...props} />
      </WithHeader>
    )
  }
  return <Rows data={view.data} />
}

function NoRows({
  data,
  search,
  filter,
  onClearSearch,
  onShowAll,
}: Omit<Props, 'view' | 'onRetry'> & { data: ImagingRequestList }) {
  if (search) {
    return (
      <EmptyState
        type="no-results"
        className="py-16"
        title={`No requests match “${search}”`}
        description="Check the patient name or visit ID, or clear the search."
        action={
          <Button variant="neutral" onClick={onClearSearch}>
            Clear search
          </Button>
        }
      />
    )
  }
  if (filter !== 'all' && data.counts.all > 0) {
    // Not drawn in Figma: a filter chip with (0) requests.
    return (
      <EmptyState
        type="no-results"
        className="py-16"
        title="No requests match this filter"
        action={
          <Button variant="neutral" onClick={onShowAll}>
            Show all requests
          </Button>
        }
      />
    )
  }
  return (
    <EmptyState
      className="py-16"
      title="No imaging requests right now"
      description="When a doctor requests an X-ray it will appear here with its priority."
    />
  )
}

function Rows({ data }: { data: ImagingRequestList }) {
  const navigate = useNavigate()
  return (
    <div role="table" aria-label="Imaging requests" className="flex flex-col gap-3">
      <ImagingRequestHeader />
      <div>
        {data.rows.map((r) => (
          <ImagingRequestRow
            key={r.id}
            patient={r.patient.name}
            visit={visitLine(r)}
            exam={examName(r)}
            view={viewsText(r)}
            requestedBy={r.requestedBy ?? '—'}
            requestedAt={requestedAtText(r)}
            priority={r.priority}
            status={r.status}
            actionLabel={actionLabel(r)}
            onOpen={() => navigate(requestPath(r))}
          />
        ))}
      </div>
    </div>
  )
}
