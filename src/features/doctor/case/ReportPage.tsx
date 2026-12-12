import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { saveReport } from '@/api'
import { Button, TextArea } from '@/components/ui'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { formatTime } from '@/lib/dates'
import { toast } from '@/store/toastStore'
import type { ReportInput } from '@/types/models'
import { CaseCard, CaseFooter } from '../shared/CaseCard'
import { isWaitingForXray } from '../shared/caseProgress'
import { useCaseSave } from '../shared/useCaseSave'
import { keptValues, useKeptForm } from '../shared/useKeptForm'
import { saveFailure } from '../shared/useTakeCase'
import { useCaseContext } from './caseContext'
import { LockedTab } from './LockedTab'
import { reportSchema, toReportText, toReportValues, type ReportValues } from './reportSchema'

/**
 * Case Details › Medical report (Figma 4042:21616; draft saved 4042:21832; saved 4042:22048;
 * save failed 4042:22267). Demo key: E validation errors. F makes the next save fail.
 */
export function ReportPage() {
  const { bundle } = useCaseContext()
  return isWaitingForXray(bundle.visit) ? <LockedTab /> : <ReportForm />
}

function ReportForm() {
  const { bundle, closed } = useCaseContext()
  const { visit, report: saved, imagingRequests } = bundle
  const hasXray = imagingRequests.length > 0
  const [initial] = useState(() => keptValues(visit.id, 'report', toReportValues(saved)))
  const form = useForm<ReportValues>({
    resolver: zodResolver(reportSchema(hasXray)),
    defaultValues: initial,
  })
  const keep = useKeptForm(visit.id, 'report', form, toReportValues(saved))
  const save = useCaseSave(visit, (input: ReportInput) => saveReport(visit.id, input))
  const final = !!saved && !saved.isDraft
  const savingDraft = save.isPending && save.variables.isDraft
  const saving = save.isPending && !savingDraft
  const failed = save.isError && !save.variables.isDraft

  const run = (values: ReportValues, isDraft: boolean) =>
    save.mutate(
      { findingsAndPlan: toReportText(values), isDraft },
      {
        onSuccess: () => {
          keep.markSaved(values)
          if (isDraft) return
          toast({
            type: 'success',
            title: 'Report saved',
            message: 'Next: add the prescription.',
          })
        },
      },
    )
  useDemoKeys({ E: () => void form.trigger() })

  let message = 'AI results are not copied into the report. Write your own findings.'
  if (saving) message = 'Saving report…'
  else if (save.isError) {
    message = saveFailure(save.error, 'Could not save. Your report is kept — try again.')
  } else if (final && keep.unsaved) message = 'You have unsaved changes.'
  else if (final) message = `Saved at ${formatTime(saved.savedAt)} by ${saved.doctor}`
  else if (saved && !keep.unsaved) message = 'Draft saved'

  const area = (name: keyof ReportValues, label: string) => (
    <TextArea
      className="min-h-[140px]"
      label={label}
      error={form.formState.errors[name]?.message}
      readOnly={closed}
      {...form.register(name)}
    />
  )
  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((values) => run(values, false))}
      className="flex flex-col gap-4"
    >
      <div inert={saving} className="grid grid-cols-2 items-start gap-4">
        <CaseCard title="Report" tight>
          {area('history', 'History of present illness *')}
          {area('examination', 'Examination *')}
        </CaseCard>
        <CaseCard title="Findings & plan" tight>
          {area('imaging', hasXray ? 'Imaging findings *' : 'Imaging findings')}
          {area('plan', 'Assessment & plan *')}
        </CaseCard>
      </div>
      <CaseFooter message={message}>
        {!closed && (
          <>
            <Button
              variant="neutral"
              disabled={saving || final}
              loading={savingDraft}
              onClick={() => run(form.getValues(), true)}
            >
              Save draft
            </Button>
            <Button type="submit" loading={saving}>
              {saving ? 'Saving' : failed ? 'Retry' : 'Save report'}
            </Button>
          </>
        )}
      </CaseFooter>
    </form>
  )
}
