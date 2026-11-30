import { useState, type ReactNode } from 'react'
import { Alert, Button, EmptyState, FilterChip, PageTitle, SkeletonRow } from '@/components/ui'
import {
  NOTIFICATIONS_EMPTY_TITLE,
  NOTIFICATIONS_ERROR,
  notificationLook,
  notificationsCopy,
} from '@/config/notifications'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import type { NotificationCategory, Role } from '@/types/domain'
import type { AppNotification } from '@/types/models'
import { NotificationDetailsCard } from './NotificationDetailsCard'
import { NotificationList } from './NotificationList'
import { useNotifications } from './useNotifications'

type Filter = 'all' | 'unread' | NotificationCategory
type ForcedView = 'loading' | 'error' | 'empty' | null

const matches = (filter: Filter, role: Role) => (n: AppNotification) =>
  filter === 'all'
    ? true
    : filter === 'unread'
      ? !n.read
      : notificationLook(n.type, role).category === filter

/**
 * Notifications page, shared by every role (Figma Default 4025:7134, Empty 4025:7390,
 * Loading 4025:7515, Could not load 4025:7675, plus the "marked as read" frames).
 */
export function NotificationsPage({ role }: { role: Role }) {
  const copy = notificationsCopy[role]
  const { query, items: data, unread, markOne, markAll } = useNotifications()
  const [filter, setFilter] = useState<Filter>('all')
  const [selectedId, setSelectedId] = useState<string>()
  const [forced, setForced] = useState<ForcedView>(null)
  const [alertDismissed, setAlertDismissed] = useState(false)

  useDemoKeys({
    L: () => setForced((v) => (v === 'loading' ? null : 'loading')),
    E: () => setForced((v) => (v === 'error' ? null : 'error')),
    '0': () => setForced((v) => (v === 'empty' ? null : 'empty')),
    O: () => useDemoStore.getState().toggleOffline(),
    F: () => useDemoStore.getState().armFailure(),
  })

  const loading = forced === 'loading' || query.isPending
  const failed = !loading && (forced === 'error' || query.isError)
  const items = forced === 'empty' ? [] : data
  const unreadCount = forced === 'empty' ? 0 : unread
  const visible = items.filter(matches(filter, role))
  const selected = visible.find((n) => n.id === selectedId) ?? visible[0]

  const retry = () => {
    setForced(null)
    setAlertDismissed(false)
    void query.refetch()
  }

  const chips: { value: Filter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'unread', label: 'Unread' },
    ...copy.filters.map((f) => ({ value: f.category, label: f.label })),
  ]

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        title="Notifications"
        subtitle={copy.subtitle}
        actions={
          <Button
            variant="neutral"
            disabled={loading || failed || unreadCount === 0}
            loading={markAll.isPending}
            onClick={() => markAll.mutate()}
          >
            Mark all as read
          </Button>
        }
      />

      {failed && !alertDismissed && (
        <Alert
          type="error"
          title="Notifications are out of date"
          actionLabel="Retry"
          onAction={retry}
          onDismiss={() => setAlertDismissed(true)}
        >
          The last update failed. Showing nothing until the list reloads.
        </Alert>
      )}

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter notifications">
        {chips.map((chip) => (
          <FilterChip
            key={chip.value}
            selected={filter === chip.value}
            onClick={() => setFilter(chip.value)}
          >
            {chip.label} ({items.filter(matches(chip.value, role)).length})
          </FilterChip>
        ))}
      </div>

      {loading ? (
        <div role="status" className="rounded-xl border border-gray-100 bg-gray-25 px-6 py-6">
          <span className="sr-only">Loading notifications…</span>
          <div className="flex flex-col gap-3">
            {Array.from({ length: 7 }, (_, i) => (
              <SkeletonRow key={i} />
            ))}
          </div>
        </div>
      ) : failed ? (
        <StatusCard>
          <EmptyState
            type="error"
            className="w-auto"
            title={NOTIFICATIONS_ERROR.title}
            description={NOTIFICATIONS_ERROR.message}
            action={<Button onClick={retry}>Retry</Button>}
          />
        </StatusCard>
      ) : !selected ? (
        <StatusCard>
          <EmptyState
            className="w-auto"
            title={NOTIFICATIONS_EMPTY_TITLE}
            description={copy.empty.page}
          />
        </StatusCard>
      ) : (
        <div className="grid grid-cols-[minmax(0,720fr)_minmax(300px,348fr)] items-start gap-4">
          <NotificationList
            role={role}
            items={visible}
            unread={unreadCount}
            selectedId={selected.id}
            onSelect={setSelectedId}
            onMarkRead={(id) => markOne.mutate(id)}
          />
          <NotificationDetailsCard
            role={role}
            notification={selected}
            marking={markOne.isPending && markOne.variables === selected.id}
            onMarkRead={() => markOne.mutate(selected.id)}
          />
        </div>
      )}
    </div>
  )
}

/** Full-width card that centres the empty / error state (Figma: 598px tall at 1440). */
function StatusCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[598px] items-center justify-center rounded-xl border border-gray-100 bg-gray-25 p-6">
      {children}
    </div>
  )
}
