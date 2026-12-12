import { CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert, Button, InfoField } from '@/components/ui'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { formatTime } from '@/lib/dates'
import type { CaseBundle } from '@/types/models'
import { CaseCard, CaseFooter } from '../shared/CaseCard'
import { isWaitingForXray } from '../shared/caseProgress'
import { doctorPaths } from '../shared/caseText'
import { useCaseContext } from './caseContext'
import { CompleteCaseDialog } from './CompleteCaseDialog'
import { checkRows, missingSentence, timeInDepartment, type CheckRow } from './completion'
import { diagnosisText } from './diagnosisSchema'
import { LockedTab } from './LockedTab'

/**
 * Case Completion (Figma 4044:20513; missing step 4044:20658; no X-ray 4542:59476). The dialogs
 * are in `CompleteCaseDialog`. Demo key: F makes the completion fail.
 */
export function CompleteCasePage() {
  const { bundle, closed } = useCaseContext()
  const { visit } = bundle
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const rows = checkRows(bundle)
  const incomplete = !closed && rows.some((r) => r.missing)

  // Nothing to complete while the X-ray is awaited; a cancelled visit has no checklist.
  if (isWaitingForXray(visit) || visit.status === 'cancelled') return <LockedTab />

  const doctor = visit.assignedDoctor?.name
  const done = visit.completedAt
    ? `Completed at ${formatTime(visit.completedAt)}${doctor ? ` by ${doctor}` : ''}`
    : null

  return (
    <>
      {incomplete && !dismissed && (
        <Alert
          type="error"
          title="The case cannot be completed yet"
          onDismiss={() => setDismissed(true)}
        >
          {missingSentence(rows)} Required steps are marked below.
        </Alert>
      )}
      <div className="grid grid-cols-[minmax(0,640fr)_minmax(0,428fr)] items-start gap-4">
        <CaseCard title="Before you complete" tight>
          {rows.map((row) => (
            <Check
              key={row.title}
              row={row}
              onOpen={() => navigate(doctorPaths.case(visit.id, row.link!.tab))}
            />
          ))}
        </CaseCard>
        <SummaryCard bundle={bundle} />
      </div>
      <CaseFooter message={done ?? 'Completing removes the patient from the active queue.'}>
        <Button variant="neutral" onClick={() => navigate(doctorPaths.case(visit.id))}>
          Back to case
        </Button>
        {(!closed || open) && (
          <Button disabled={incomplete} onClick={() => setOpen(true)}>
            Complete case
          </Button>
        )}
      </CaseFooter>
      {open && <CompleteCaseDialog visit={visit} onClose={() => setOpen(false)} />}
    </>
  )
}

function Check({ row, onOpen }: { row: CheckRow; onOpen: () => void }) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 rounded-lg border px-4 py-3.5',
        row.missing ? 'border-error-100 bg-error-25' : 'border-gray-50',
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <CircleCheck
          aria-hidden
          className={cn('size-5 shrink-0', row.missing ? 'text-error-500' : 'text-green-500')}
        />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-14-semibold text-gray-800">{row.title}</p>
          <p className={cn('text-12-regular', row.missing ? 'text-error-500' : 'text-gray-500')}>
            {row.text}
          </p>
        </div>
      </div>
      {row.link && (
        <Button variant="text" onClick={onOpen}>
          {row.link.label}
        </Button>
      )}
    </div>
  )
}

function SummaryCard({ bundle }: { bundle: CaseBundle }) {
  const now = useNow(60_000)
  const { visit, diagnosis, analysis, imagingRequests } = bundle
  const until = visit.completedAt ? Date.parse(visit.completedAt) : now
  const final = diagnosis && !diagnosis.isDraft ? diagnosis.primaryDiagnosis : undefined
  return (
    <CaseCard title="Case summary">
      <InfoField label="Final diagnosis (doctor)" value={diagnosisText(final)} />
      {analysis?.status === 'completed' ? (
        <InfoField
          label="AI result"
          value={`Fracture suspicion ${analysis.suspicion ?? 0}% · decision support only`}
        />
      ) : (
        <InfoField
          label="X-ray & AI"
          value={
            imagingRequests.length
              ? 'Reviewed without AI · AI unavailable'
              : 'Not requested · no AI priority'
          }
        />
      )}
      <InfoField label="Time in department" value={timeInDepartment(visit.arrivalTime, until)} />
      <InfoField label="Documents shared with" value="Reception · Patient record" />
    </CaseCard>
  )
}
