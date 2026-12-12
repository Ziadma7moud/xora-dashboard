import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { getDiagnosisCodes, queryKeys, saveDiagnosis } from '@/api'
import { Alert, Button, Select, TextArea } from '@/components/ui'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { formatTime } from '@/lib/dates'
import { toast } from '@/store/toastStore'
import type { DiagnosisInput } from '@/types/models'
import { CaseCard, CaseFooter } from '../shared/CaseCard'
import { isWaitingForXray } from '../shared/caseProgress'
import { useCaseSave } from '../shared/useCaseSave'
import { keptValues, useAutosave, useKeptForm } from '../shared/useKeptForm'
import { failureText, saveFailure } from '../shared/useTakeCase'
import { AiComparisonCard } from './AiComparisonCard'
import { useCaseContext } from './caseContext'
import {
  diagnosisChoices,
  diagnosisSchema,
  diagnosisText,
  DISPOSITIONS,
  SEVERITIES,
  toDiagnosisInput,
  toDiagnosisValues,
  type DiagnosisValues,
} from './diagnosisSchema'
import { LockedTab } from './LockedTab'

type Choice = { value: string; label: string }

/**
 * Case Details › Diagnosis (Figma 4042:20512; validation 4042:20730; saving 4042:20950; saved
 * 4042:21169; compare required 4316:45960; save failed 4042:21396; no X-ray 4542:59473).
 * Demo key: E validation errors. F makes the next save fail.
 */
export function DiagnosisPage() {
  const { bundle } = useCaseContext()
  return isWaitingForXray(bundle.visit) ? <LockedTab /> : <DiagnosisForm />
}

function DiagnosisForm() {
  const { bundle, closed } = useCaseContext()
  const { visit, analysis, diagnosis: saved } = bundle
  const aiResult = analysis?.status === 'completed' ? analysis : null
  const codes = useQuery({
    queryKey: queryKeys.diagnosisCodes(),
    queryFn: () => getDiagnosisCodes(),
    staleTime: Infinity,
  })
  const choices = diagnosisChoices(codes.data ?? [], bundle)
  const [alertClosed, setAlertClosed] = useState(false)

  const [initial] = useState(() => keptValues(visit.id, 'diagnosis', toDiagnosisValues(saved)))
  const form = useForm<DiagnosisValues>({
    resolver: zodResolver(diagnosisSchema(!!aiResult)) as never,
    defaultValues: initial,
  })
  const { errors } = form.formState
  const final = !!saved && !saved.isDraft

  const keep = useKeptForm(visit.id, 'diagnosis', form, toDiagnosisValues(saved))
  const save = useCaseSave(visit, (input: DiagnosisInput) => saveDiagnosis(visit.id, input))
  const run = (values: DiagnosisValues, isDraft: boolean) => {
    setAlertClosed(false)
    save.mutate(toDiagnosisInput(values, choices, isDraft), {
      onSuccess: () => {
        keep.markSaved(values)
        if (isDraft) return
        toast({
          type: 'success',
          title: 'Diagnosis saved',
          message: 'Next: complete the medical report.',
        })
      },
    })
  }
  // Never while another save runs, and never over a saved diagnosis: a draft would reopen it.
  useAutosave(form, (values) => {
    if (!final && !closed && !save.isPending) run(values, true)
  })
  const submit = form.handleSubmit(
    (values) => run(values, false),
    () => setAlertClosed(false),
  )
  const savingDraft = save.isPending && !!save.variables.isDraft
  const saving = save.isPending && !savingDraft
  const failed = save.isError && !save.variables.isDraft

  useDemoKeys({ E: () => void form.trigger() })

  let message = 'Fields marked * are required.'
  if (saving) message = 'Saving diagnosis…'
  else if (save.isError) message = saveFailure(save.error, 'Could not save. Your entries are kept.')
  else if (final && keep.unsaved) message = 'You have unsaved changes.'
  else if (final) message = `Saved at ${formatTime(saved.savedAt)} by ${saved.doctor}`
  else if (saved) message = `Draft autosaved ${formatTime(saved.savedAt)}`

  const incomplete = errors.code || errors.clinicalFindings || errors.disposition
  let alert = null
  if (failed) {
    alert = (
      <Alert
        type="error"
        prominent
        title="Could not save the diagnosis"
        actionLabel="Retry"
        onAction={() => void submit()}
        onDismiss={() => setAlertClosed(true)}
      >
        Your entries are kept. {failureText(save.error)}
      </Alert>
    )
  } else if (incomplete) {
    alert = (
      <Alert
        type="error"
        title="Complete the required fields"
        onDismiss={() => setAlertClosed(true)}
      >
        {aiResult
          ? 'Select a primary diagnosis, describe your findings and record how you compared with the AI result.'
          : 'Select a primary diagnosis and describe your findings.'}
      </Alert>
    )
  } else if (aiResult) {
    alert = (
      <Alert
        title={`AI suggestion: fracture suspicion ${aiResult.suspicion ?? 0}%${aiResult.region ? ` (${aiResult.region})` : ''}`}
        onDismiss={() => setAlertClosed(true)}
      >
        AI is decision support only. Your diagnosis is the final clinical decision.
      </Alert>
    )
  }

  const select = (
    name: 'code' | 'severity' | 'disposition',
    label: string,
    placeholder: string,
    options: Choice[],
  ) => (
    <Controller
      control={form.control}
      name={name}
      render={({ field }) => (
        <Select
          className="min-h-[84px]"
          label={label}
          placeholder={placeholder}
          options={options}
          value={field.value}
          onChange={field.onChange}
          onBlur={field.onBlur}
          error={errors[name]?.message}
          disabled={closed}
        />
      )}
    />
  )

  return (
    <form noValidate onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
      {!alertClosed && alert}
      <div
        inert={saving}
        className="grid grid-cols-[minmax(0,672fr)_minmax(0,396fr)] items-start gap-4"
      >
        <CaseCard title="Clinical diagnosis">
          {select(
            'code',
            'Primary diagnosis *',
            codes.isError ? 'Could not load the diagnosis list' : 'Select a diagnosis',
            choices.map((c) => ({ value: c.code, label: diagnosisText(c) })),
          )}
          <TextArea
            className="min-h-[140px]"
            label="Clinical findings *"
            error={errors.clinicalFindings?.message}
            readOnly={closed}
            {...form.register('clinicalFindings')}
          />
          <div className="grid grid-cols-2 gap-4">
            {select('severity', 'Severity', 'Select severity', SEVERITIES)}
            {select('disposition', 'Disposition', 'Select disposition', DISPOSITIONS)}
          </div>
        </CaseCard>
        <AiComparisonCard
          form={form}
          hasAiResult={!!aiResult}
          hasXray={bundle.imagingRequests.length > 0}
          disabled={closed}
        />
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
              {saving ? 'Saving' : failed ? 'Retry' : 'Save diagnosis'}
            </Button>
          </>
        )}
      </CaseFooter>
    </form>
  )
}
