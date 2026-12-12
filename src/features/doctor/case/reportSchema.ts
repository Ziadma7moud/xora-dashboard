import { z } from 'zod'
import type { Report } from '@/types/models'

export type ReportValues = {
  history: string
  examination: string
  imaging: string
  plan: string
}

/** Headings of the four Figma fields inside the one report text of the contract. */
const HEADINGS: [keyof ReportValues, string][] = [
  ['history', 'History of present illness'],
  ['examination', 'Examination'],
  ['imaging', 'Imaging findings'],
  ['plan', 'Assessment & plan'],
]

/** "Imaging findings" is required only when there is an X-ray to describe. */
export const reportSchema = (hasXray: boolean) =>
  z.object({
    history: z.string().trim().min(1, 'Describe the history of present illness.'),
    examination: z.string().trim().min(1, 'Describe your examination.'),
    imaging: hasXray ? z.string().trim().min(1, 'Describe the imaging findings.') : z.string(),
    plan: z.string().trim().min(1, 'Write your assessment and plan.'),
  })

/** `findingsAndPlan`: each filled field under its heading. */
export const toReportText = (values: ReportValues): string =>
  HEADINGS.filter(([key]) => values[key].trim())
    .map(([key, heading]) => `${heading}\n${values[key].trim()}`)
    .join('\n\n')

/** The four fields back from the saved text. Text without our headings goes into the plan. */
export function toReportValues(report: Report | null): ReportValues {
  const values: ReportValues = { history: '', examination: '', imaging: '', plan: '' }
  let current: keyof ReportValues = 'plan'
  for (const line of (report?.findingsAndPlan ?? '').split('\n')) {
    const heading = HEADINGS.find(([, text]) => text === line.trim())
    if (heading) current = heading[0]
    else values[current] += `${line}\n`
  }
  for (const [key] of HEADINGS) values[key] = values[key].trim()
  return values
}
