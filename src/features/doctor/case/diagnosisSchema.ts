import { z } from 'zod'
import type { AiComparison, Disposition, Severity } from '@/types/domain'
import type { CaseBundle, Diagnosis, DiagnosisCode, DiagnosisInput } from '@/types/models'

export const SEVERITIES: { value: Severity; label: string }[] = [
  { value: 'mild', label: 'Mild' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'severe', label: 'Severe' },
]
export const DISPOSITIONS: { value: Disposition; label: string }[] = [
  { value: 'discharge', label: 'Discharge' },
  { value: 'discharge_follow_up', label: 'Discharge with follow-up' },
  { value: 'admit', label: 'Admit' },
  { value: 'refer', label: 'Refer' },
  { value: 'surgery', label: 'Surgery' },
]
export const dispositionLabel = (value: Disposition | undefined) =>
  DISPOSITIONS.find((d) => d.value === value)?.label ?? '—'

/** Empty text = nothing chosen yet (the Select component works with text values). */
export type DiagnosisValues = {
  code: string
  clinicalFindings: string
  severity: Severity | ''
  disposition: Disposition | ''
  aiComparison: AiComparison | ''
}

/** `aiComparison` is required only when the case has an AI result. */
export const diagnosisSchema = (hasAiResult: boolean) =>
  z.object({
    code: z.string().min(1, 'Select a primary diagnosis.'),
    clinicalFindings: z.string().trim().min(1, 'Describe your findings.'),
    severity: z.string(),
    disposition: z.string().min(1, 'Select a disposition.'),
    aiComparison: hasAiResult ? z.string().min(1, 'Choose one option.') : z.string(),
  })

export const toDiagnosisValues = (d: Diagnosis | null): DiagnosisValues => ({
  code: d?.primaryDiagnosis?.code ?? '',
  clinicalFindings: d?.clinicalFindings ?? '',
  severity: d?.severity ?? '',
  disposition: d?.disposition ?? '',
  aiComparison: d?.aiComparison ?? '',
})

export function toDiagnosisInput(
  values: DiagnosisValues,
  codes: DiagnosisCode[],
  isDraft: boolean,
): DiagnosisInput {
  const primaryDiagnosis = codes.find((c) => c.code === values.code)
  return {
    isDraft,
    clinicalFindings: values.clinicalFindings.trim(),
    ...(primaryDiagnosis && { primaryDiagnosis }),
    ...(values.severity && { severity: values.severity }),
    ...(values.disposition && { disposition: values.disposition }),
    ...(values.aiComparison && { aiComparison: values.aiComparison }),
  }
}

/**
 * The list with the injured side on the labels, as in Figma ("Distal radius fracture, left"). The
 * side is known from the X-ray order. A code saved earlier keeps the label it was saved with.
 */
export function diagnosisChoices(
  codes: DiagnosisCode[],
  { imagingRequests, diagnosis }: CaseBundle,
): DiagnosisCode[] {
  const side = imagingRequests.at(-1)?.side
  const suffix = side === 'left' || side === 'right' ? `, ${side}` : ''
  const { code: savedCode, label: savedLabel } = diagnosis?.primaryDiagnosis ?? {}
  const saved = savedCode && savedLabel ? { code: savedCode, label: savedLabel } : null
  const choices = codes.map(({ code, label }) =>
    saved?.code === code ? saved : { code, label: label + suffix },
  )
  return saved && !codes.some((c) => c.code === saved.code) ? [saved, ...choices] : choices
}

/** "Distal radius fracture, left (S52.5)" */
export const diagnosisText = (d: Partial<DiagnosisCode> | undefined) =>
  d?.code ? `${d.label} (${d.code})` : '—'
