import { Controller, type UseFormReturn } from 'react-hook-form'
import { RadioButton } from '@/components/ui'
import type { AiComparison } from '@/types/domain'
import { CaseCard } from '../shared/CaseCard'
import type { DiagnosisValues } from './diagnosisSchema'
import { OptionTile } from './OptionTile'
import { COMPARISON_LABEL } from './xrayCase'

const OPTIONS = Object.entries(COMPARISON_LABEL) as [AiComparison, string][]

/** "Compared with the AI result": agree, disagree or unclear. Without an AI result only a note. */
export function AiComparisonCard({
  form,
  hasAiResult,
  hasXray,
  disabled,
}: {
  form: UseFormReturn<DiagnosisValues>
  hasAiResult: boolean
  hasXray: boolean
  disabled: boolean
}) {
  if (!hasAiResult) {
    return (
      <CaseCard title="X-ray & AI" tight>
        <p className="text-14-regular text-gray-500">
          {hasXray
            ? 'AI unavailable: the analysis of this X-ray gave no result, so there is nothing to compare with. Your clinical diagnosis completes the case.'
            : 'No X-ray was requested for this visit, so there is no AI result and no AI priority. Your clinical diagnosis completes the case.'}
        </p>
      </CaseCard>
    )
  }
  const error = form.formState.errors.aiComparison?.message
  return (
    <CaseCard title="Compared with the AI result *" tight>
      <p className="text-14-regular text-gray-500">
        Record how your assessment compares. This is saved with your diagnosis for audit.
      </p>
      <Controller
        control={form.control}
        name="aiComparison"
        render={({ field }) => (
          <div
            role="radiogroup"
            aria-label="Compared with the AI result"
            className="flex flex-col gap-3"
          >
            {OPTIONS.map(([value, label]) => (
              <div key={value} className="flex">
                <OptionTile selected={field.value === value}>
                  <RadioButton
                    name={field.name}
                    label={label}
                    checked={field.value === value}
                    onChange={() => field.onChange(value)}
                    disabled={disabled}
                  />
                </OptionTile>
              </div>
            ))}
          </div>
        )}
      />
      {error && (
        <p role="alert" className="text-12-regular text-error-500">
          {error}
        </p>
      )}
    </CaseCard>
  )
}
