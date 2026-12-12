import type { CaseStage, MyCase } from '@/api'
import { GENDER_LABEL } from '@/lib/patientRecord'
import { imagingBadge, visitBadge } from '@/lib/visit'
import type { BadgeStatus, Gender, VisitStatus } from '@/types/domain'
import type { ImagingRequest, Visit } from '@/types/models'

/** Tabs of the case page; each one is a route under `/doctor/cases/:visitId`. */
export type CaseTab = '' | 'patient' | 'history' | 'xray' | 'diagnosis' | 'report' | 'prescription'

/** Doctor routes. */
export const doctorPaths = {
  dashboard: '/doctor',
  queue: '/doctor/queue',
  priority: (visitId: string) => `/doctor/queue/${visitId}`,
  cases: '/doctor/cases',
  case: (visitId: string, tab: CaseTab | 'request-xray' | 'complete' = '') =>
    `/doctor/cases/${visitId}${tab && `/${tab}`}`,
}

/** "Her case" / "his case" inside sentences. */
export const possessive = (gender: Gender) => (gender === 'female' ? 'her' : 'his')

/** "ER-2026-00418 · 35 years · Female" */
export const caseMeta = (visit: Pick<Visit, 'visitCode' | 'patient'>) =>
  `${visit.visitCode} · ${visit.patient.age} years · ${GENDER_LABEL[visit.patient.gender]}`

/** "AP + Lateral" */
export const viewNames = (r: Pick<ImagingRequest, 'views'>) => r.views.join(' + ')

/** Status of a case in the doctor's lists: the AI stage, or the visit status around it. */
export function caseBadge({ stage, visit, imaging }: MyCase): BadgeStatus {
  const badges: Partial<Record<CaseStage, BadgeStatus>> = {
    'in-review': 'being-reviewed',
    'ai-processing': 'ai-processing',
    'ai-failed': 'ai-failed',
    ready: 'ai-completed',
  }
  return badges[stage] ?? (imaging ? imagingBadge(imaging.status) : visitBadge(visit.status))
}

export const isClosed = (status: VisitStatus) => status === 'completed' || status === 'cancelled'
