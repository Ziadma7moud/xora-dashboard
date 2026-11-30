import { Activity } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { Alert, Button, EmptyState, SkeletonRow, StatusBadge } from '@/components/ui'
import { TwoLine } from '@/components/ui/TableRowParts'
import type { RecentUpload, UploadStatus } from '@/api'
import type { CardView } from '@/features/shared/dashboard/cardView'
import { DashboardCard } from '@/features/shared/dashboard/DashboardCard'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { formatTime } from '@/lib/dates'
import { imagingBadge } from '@/lib/visit'
import { radiologyPaths } from '../shared/requestText'

const link = { label: 'History', to: radiologyPaths.history }

type Props = {
  view: CardView<UploadStatus>
  onRetry: () => void
  onDismissAlert: (id: string) => void
  className?: string
}

/** "Upload & AI status" — today's latest uploads and any upload that did not finish (Figma 4030:9569). */
export function UploadStatusCard({ view, onRetry, onDismissAlert, className }: Props) {
  return (
    <DashboardCard
      icon={Activity}
      title="Upload & AI status"
      link={link}
      compact
      className={cn('gap-4', className)}
    >
      <Body view={view} onRetry={onRetry} onDismissAlert={onDismissAlert} />
    </DashboardCard>
  )
}

function Body({ view, onRetry, onDismissAlert }: Omit<Props, 'className'>) {
  const navigate = useNavigate()
  if (view.kind === 'loading') {
    return (
      <div role="status" className="flex flex-col gap-3">
        <span className="sr-only">Loading upload status…</span>
        {Array.from({ length: 5 }, (_, i) => (
          <SkeletonRow key={i} />
        ))}
      </div>
    )
  }
  if (view.kind === 'error') {
    // Not drawn in Figma: same pattern as the "Pending requests" error.
    return (
      <EmptyState
        type="error"
        className="w-full py-4"
        title="Could not load upload status"
        description="We could not reach the server. Check your connection and try again."
        action={<Button onClick={onRetry}>Retry</Button>}
      />
    )
  }
  const { recent, alerts } = view.data
  if (recent.length + alerts.length === 0) {
    return (
      <EmptyState
        className="w-full py-4"
        title="No uploads yet today"
        description="Uploaded X-rays and their AI analysis status will show here."
      />
    )
  }
  return (
    <div className="flex flex-col gap-3">
      {recent.length > 0 && (
        <ul className="flex flex-col gap-3">
          {recent.map((request) => (
            <StatusRow key={request.id} request={request} />
          ))}
        </ul>
      )}
      {alerts.length > 0 && (
        <>
          <p className="text-14-semibold text-gray-500">Upload alerts</p>
          {alerts.map((alert) => (
            <Alert
              key={alert.id}
              type="warning"
              title={alert.title}
              actionLabel="Retry"
              // The link is "/imaging-requests/{id}".
              onAction={() => navigate(radiologyPaths.upload(alert.link!.split('/')[2]!))}
              onDismiss={() => onDismissAlert(alert.id)}
            >
              {alert.body}
            </Alert>
          ))}
        </>
      )}
    </div>
  )
}

function StatusRow({ request }: { request: RecentUpload }) {
  const now = useNow(30_000)
  const uploaded = request.uploadedAt ?? request.requestedAt
  let caption = 'Retry or escalate'
  if (request.status === 'uploaded') {
    const minutes = Math.max(1, Math.floor((now - Date.parse(uploaded)) / 60_000))
    caption = `Started ${minutes} min ago`
  } else if (request.status === 'analyzed') {
    caption = 'Doctor notified'
  }
  return (
    <li>
      <Link
        to={radiologyPaths.aiStatus(request.id)}
        className="flex items-center justify-between gap-3 rounded-lg border border-gray-50 px-4 py-3 hover:bg-primary-25"
      >
        <TwoLine
          primary={request.patient.fullName}
          secondary={`${request.exam} · uploaded ${formatTime(uploaded)}`}
        />
        <div className="flex shrink-0 flex-col items-end gap-1">
          <StatusBadge status={imagingBadge(request.status)} />
          <p className="text-12-regular whitespace-nowrap text-gray-500">{caption}</p>
        </div>
      </Link>
    </li>
  )
}
