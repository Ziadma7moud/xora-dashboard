import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert, Button, PageTitle } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { cn } from '@/lib/cn'
import { formatTime } from '@/lib/dates'
import { PatientStatCards } from './PatientStatCards'
import { PatientTableCard } from './PatientTableCard'
import { usePatientList, type ForcedView } from './usePatientList'

export const REGISTER_PATH = '/reception/patients/new'

/**
 * Receptionist › Patient Management.
 * Default (`/reception/patients`): Default 2447:16228, Loading 2481:23926, Empty 2481:24190,
 * load error 2481:24821, Offline 2481:25121.
 * Search (`/reception/patients/search`, opened from the header field): results 2484:26399 / 2484:27464 / 2484:26909,
 * no patients yet 2484:28387, Loading 2484:27812, Could not load 2484:28137.
 */
export function PatientListPage({ mode = 'default' }: { mode?: 'default' | 'search' }) {
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const [forced, setForced] = useState<ForcedView>(null)
  const [dismissed, setDismissed] = useState({ error: false, offline: false })
  const [lastOnline, setLastOnline] = useState(online)
  const isSearch = mode === 'search'
  const list = usePatientList({ withStats: !isSearch, forced })

  // Connection changed: show the offline banner again the next time it drops.
  if (online !== lastOnline) {
    setLastOnline(online)
    setDismissed((d) => ({ ...d, offline: false }))
  }

  const toggle = (view: Exclude<ForcedView, null>) => setForced((v) => (v === view ? null : view))
  useDemoKeys({
    L: () => toggle('loading'),
    E: () => toggle('error'),
    '0': () => toggle('empty'),
    O: () => useDemoStore.getState().toggleOffline(),
    F: () => useDemoStore.getState().armFailure(),
  })

  const retry = () => {
    setForced(null)
    setDismissed((d) => ({ ...d, error: false }))
    list.refetch()
  }
  const register = () => navigate(REGISTER_PATH)

  const showOffline = !online && !dismissed.offline
  // Search mode shows the failure inside the card only (2484:28137).
  const showError = !isSearch && online && list.failed && !dismissed.error

  return (
    <div className="flex flex-col">
      <PageTitle
        compact
        title="Patient Management"
        subtitle="Search, register and manage patient records."
        actions={
          <Button
            size="action"
            className="w-[235px] justify-between!"
            iconEnd={<Plus className="size-5" aria-hidden />}
            onClick={register}
          >
            Register new patient
          </Button>
        }
      />

      {showOffline && (
        <Alert
          type="warning"
          title="You are offline"
          className="mt-3"
          onDismiss={() => setDismissed((d) => ({ ...d, offline: true }))}
        >
          {list.lastUpdatedAt
            ? `Showing the last data received at ${formatTime(new Date(list.lastUpdatedAt).toISOString())}. `
            : ''}
          Changes cannot be saved until you reconnect.
        </Alert>
      )}
      {showError && (
        <Alert
          type="error"
          prominent
          title="Some dashboard data could not be loaded"
          actionLabel="Retry"
          onAction={retry}
          onDismiss={() => setDismissed((d) => ({ ...d, error: true }))}
          className="mt-6"
        >
          Check your connection and try again. Figures marked “Unavailable” may be out of date.
        </Alert>
      )}

      {!isSearch && (
        <PatientStatCards
          view={list.stats}
          className={showOffline ? 'mt-3' : showError ? 'mt-6' : 'mt-9'}
        />
      )}

      <div className={cn(isSearch ? (showOffline ? 'mt-6' : 'mt-12') : 'mt-4')}>
        <PatientTableCard
          mode={mode}
          search={list.search}
          searchedFor={list.searchedFor}
          onSearchChange={list.setSearch}
          filter={list.filter}
          onFilterChange={list.setFilter}
          page={list.page}
          onPageChange={list.setPage}
          view={list.view}
          knownTotal={list.filter === 'all' ? list.lastTotal : undefined}
          onRetry={retry}
          onRegister={register}
          onView={(id) => navigate(`/reception/patients/${id}`)}
        />
      </div>
    </div>
  )
}
