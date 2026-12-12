import { useState } from 'react'
import { Outlet, useLocation, useNavigate, useParams } from 'react-router'
import { Button, Tabs, type TabItem } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { isReadyVisit } from '@/lib/visit'
import { canComplete, isWaitingForXray } from '../shared/caseProgress'
import { CaseHeaderCard } from '../shared/CaseHeaderCard'
import { CaseSkeleton, CaseUnavailable } from '../shared/CaseStates'
import { doctorPaths, isClosed, type CaseTab } from '../shared/caseText'
import { useCase } from '../shared/useCase'
import { useTakeCase } from '../shared/useTakeCase'
import type { CaseContext } from './caseContext'

const TABS: TabItem<CaseTab>[] = [
  { value: '', label: 'Overview' },
  { value: 'patient', label: 'Patient information' },
  { value: 'history', label: 'Medical history' },
  { value: 'xray', label: 'X-ray & AI' },
  { value: 'diagnosis', label: 'Diagnosis' },
  { value: 'report', label: 'Medical report' },
  { value: 'prescription', label: 'Prescription' },
]
/** Closed while radiology and the AI work: the server takes no clinical writes then. */
const WRITING: CaseTab[] = ['diagnosis', 'report', 'prescription']

/**
 * Doctor › Case Details (`/doctor/cases/:visitId`): patient header and tabs around every case page
 * (Figma 4041:18319). Complete case has no tabs (4043:23062).
 * Demo keys: L loading · 0 case unavailable · O offline · F next request fails.
 */
export function CaseLayout() {
  const { visitId = '' } = useParams()
  const navigate = useNavigate()
  const section = useLocation().pathname.split('/')[4] ?? ''
  const tab = TABS.find((t) => t.value === section)?.value ?? ''
  const [forced, setForced] = useState<'loading' | 'unavailable' | null>(null)
  const query = useCase(visitId)
  const take = useTakeCase()

  const toggle = (v: 'loading' | 'unavailable') => setForced((f) => (f === v ? null : v))
  useDemoKeys({
    L: () => toggle('loading'),
    '0': () => toggle('unavailable'),
    O: () => useDemoStore.getState().toggleOffline(),
    F: () => useDemoStore.getState().armFailure(),
  })

  if (forced === 'loading' || query.isPending) return <CaseSkeleton />
  if (!query.data || forced === 'unavailable') {
    return (
      <CaseUnavailable
        error={query.error}
        onRetry={() => void query.refetch()}
        headerActions={<Button disabled>Complete case</Button>}
        tabs={
          <Tabs<string>
            items={TABS.map((t) => ({ ...t, disabled: true }))}
            value="none"
            onChange={() => {}}
          />
        }
      />
    )
  }

  const bundle = query.data
  const { visit } = bundle
  const closed = isClosed(visit.status)
  const completing = section === 'complete'

  const openTab = (next: CaseTab) => {
    const go = () => navigate(doctorPaths.case(visit.id, next))
    // Reading the AI result starts the review, which stops the waiting timer.
    if (next === 'xray' && isReadyVisit(visit) && visit.status !== 'in_review') {
      take.mutate(visit, { onSuccess: go })
    } else go()
  }
  const items = TABS.map((t) => ({
    ...t,
    disabled: WRITING.includes(t.value) && isWaitingForXray(visit),
  }))

  return (
    <div className="flex flex-col gap-4">
      <CaseHeaderCard
        visit={visit}
        actions={
          !completing &&
          !closed && (
            <Button
              disabled={!canComplete(bundle)}
              onClick={() => navigate(doctorPaths.case(visit.id, 'complete'))}
            >
              Complete case
            </Button>
          )
        }
      />
      {!completing && <Tabs items={items} value={tab} onChange={openTab} />}
      <Outlet context={{ bundle, closed } satisfies CaseContext} />
    </div>
  )
}
