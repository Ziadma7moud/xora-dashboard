import { formatTime } from '@/lib/dates'
import type { AiComparison } from '@/types/domain'
import type { CaseBundle } from '@/types/models'
import type { CaseTab } from '../shared/caseText'
import { hasUnsaved } from '../shared/useKeptForm'
import { diagnosisText, dispositionLabel } from './diagnosisSchema'

const AGREEMENT: Record<AiComparison, string> = {
  agree: 'agrees with AI',
  disagree: 'disagrees with AI',
  unclear: 'AI comparison unclear',
}
const UNSAVED = 'You have unsaved changes.'

export type CheckRow = {
  title: string
  text: string
  /** Blocks the completion (Figma "Missing required step"). */
  missing: boolean
  /** Button on the right, if the row has a page. */
  link?: { label: string; tab: CaseTab }
}

/** "Before you complete": what is saved and what is still missing. */
export function checkRows(bundle: CaseBundle): CheckRow[] {
  const { visit, analysis, imagingRequests, diagnosis, report, prescription } = bundle
  const unsaved = (form: string) => visit.status !== 'completed' && hasUnsaved(visit.id, form)
  const diagnosed = diagnosis && !diagnosis.isDraft ? diagnosis : null
  const reported = report && !report.isDraft ? report : null
  // A diagnosis from the first exam was written before the AI answered.
  const notCompared = analysis?.status === 'completed' && diagnosed && !diagnosed.aiComparison

  let diagnosisLine = 'Required — not saved yet'
  if (notCompared) diagnosisLine = 'Required — not compared with the AI result yet'
  else if (unsaved('diagnosis')) diagnosisLine = UNSAVED
  else if (diagnosed) {
    const without = imagingRequests.length ? 'AI unavailable' : 'no X-ray requested'
    const ai = diagnosed.aiComparison ? AGREEMENT[diagnosed.aiComparison] : without
    diagnosisLine = `${diagnosisText(diagnosed.primaryDiagnosis)} · ${ai}`
  }
  const diagnosisMissing = !diagnosed || !!notCompared || unsaved('diagnosis')
  const reportMissing = !reported || unsaved('report')

  let prescriptionLine = 'Not needed for this case'
  if (unsaved('prescription')) prescriptionLine = UNSAVED
  else if (prescription) {
    const n = prescription.medications.length
    prescriptionLine = `${n} ${n === 1 ? 'medication' : 'medications'} · saved at ${formatTime(prescription.savedAt)}`
  }

  return [
    {
      title: 'Diagnosis recorded · Required',
      text: diagnosisLine,
      missing: diagnosisMissing,
      link: { label: diagnosisMissing ? 'Open diagnosis' : 'View', tab: 'diagnosis' },
    },
    {
      title: 'Medical report · Required',
      text: !reported
        ? 'Required — not saved yet'
        : reportMissing
          ? UNSAVED
          : `Saved at ${formatTime(reported.savedAt)}`,
      missing: reportMissing,
      link: { label: reportMissing ? 'Open report' : 'View', tab: 'report' },
    },
    {
      title: 'Prescription · Optional',
      text: prescriptionLine,
      missing: unsaved('prescription'),
      link:
        prescription || unsaved('prescription')
          ? {
              label: unsaved('prescription') ? 'Open prescription' : 'View',
              tab: 'prescription',
            }
          : undefined,
    },
    {
      title: 'Disposition · Required',
      text: diagnosed?.disposition
        ? dispositionLabel(diagnosed.disposition)
        : 'Required — not saved yet',
      missing: !diagnosed?.disposition,
    },
  ]
}

const SAVE_FIRST: Partial<Record<CaseTab, string>> = {
  diagnosis: 'Save the diagnosis',
  report: 'Save the medical report',
  prescription: 'Save the prescription',
}

/** "Save the medical report first." */
export function missingSentence(rows: CheckRow[]): string {
  const steps = rows
    .filter((r) => r.missing && r.link)
    .map((r) => SAVE_FIRST[r.link!.tab]!)
    .map((text, i) => (i ? text.replace('Save ', '') : text))
  const list = [steps.slice(0, -1).join(', '), steps.at(-1)].filter(Boolean).join(' and ')
  return `${list} first.`
}

/** "1 h 52 min" / "38 min" between the arrival and the completion, or now. */
export function timeInDepartment(from: string, to: number): string {
  const minutes = Math.max(0, Math.floor((to - Date.parse(from)) / 60_000))
  const hours = Math.floor(minutes / 60)
  return hours ? `${hours} h ${minutes % 60} min` : `${minutes} min`
}
