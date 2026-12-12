/** The doctor's case: diagnosis, report, prescription, completion. */
import { db, useDb } from '@/store/db'
import type {
  CaseBundle,
  DiagnosisCode,
  DiagnosisInput,
  NextStepKey,
  PrescriptionInput,
  ReportInput,
  User,
} from '@/types/models'
import { newId } from '../ids'
import type { DiagnosisRow, PrescriptionRow, ReportRow, VisitRow } from '../rows'
import { notify, saveVisit } from './effects'
import { conflict, invalid, ok, requireFields, route } from './router'
import { findPatient, findVisit, toAnalysis, toImagingRequest, toPatient, toVisit } from './views'
import { logActivity } from './activity'

const CODES: DiagnosisCode[] = [
  { code: 'S42.0', label: 'Clavicle fracture' },
  { code: 'S52.5', label: 'Distal radius fracture' },
  { code: 'S62.0', label: 'Scaphoid fracture' },
  { code: 'S62.6', label: 'Finger fracture' },
  { code: 'S63.5', label: 'Wrist sprain' },
  { code: 'S82.6', label: 'Lateral malleolus fracture' },
  { code: 'S92.3', label: 'Metatarsal fracture' },
  { code: 'S93.4', label: 'Ankle sprain' },
]
const MEDICATIONS = [
  // Contains penicillin: the allergy conflict of Mona Said (Figma 4043:22714).
  'Amoxicillin-clavulanate 625 mg',
  'Diclofenac gel 1%',
  'Ibuprofen 400 mg tablet',
  'Naproxen 250 mg tablet',
  'Paracetamol 500 mg tablet',
  'Tramadol 50 mg capsule',
]

const matching = <T>(items: T[], search: unknown, text: (item: T) => string) => {
  const q = String(search ?? '')
    .trim()
    .toLowerCase()
  return items.filter((i) => !q || text(i).toLowerCase().includes(q))
}

/** Clinical writes need the case: taken by this doctor and still open. */
function ownCase(visitId: string, doctor: User): VisitRow {
  const visit = findVisit(visitId)
  if (visit.assignedDoctorId !== doctor.id || !['called', 'in_review'].includes(visit.status)) {
    throw conflict('Take the case before writing in it')
  }
  return visit
}

const ofVisit = <T extends { visitId: string }>(rows: T[], visitId: string) =>
  rows.find((r) => r.visitId === visitId) ?? null

/** True once the AI has answered for any of the visit's imaging requests. */
function hasAiResult(visitId: string): boolean {
  const d = db()
  const ids = d.imagingRequests.filter((r) => r.visitId === visitId).map((r) => r.id)
  return d.analyses.some((a) => ids.includes(a.imagingRequestId) && a.status === 'completed')
}

/** One diagnosis, report and prescription per visit: saving again replaces it. */
function upsert<T extends { visitId: string }>(rows: T[], next: T): T[] {
  return [...rows.filter((r) => r.visitId !== next.visitId), next]
}

function caseBundle(visit: VisitRow): CaseBundle {
  const d = db()
  const requests = d.imagingRequests.filter((r) => r.visitId === visit.id)
  const ids = requests.map((r) => r.id)
  const analysis = d.analyses.findLast((a) => ids.includes(a.imagingRequestId))
  const images = d.images.filter((i) => ids.includes(i.imagingRequestId))
  const diagnosis = ofVisit(d.diagnoses, visit.id)
  const report = ofVisit(d.reports, visit.id)
  const prescription = ofVisit(d.prescriptions, visit.id)
  const step = (key: NextStepKey, at: string | null | undefined, optional = false) => ({
    key,
    done: !!at,
    optional,
    at: at ?? null,
  })
  return {
    visit: toVisit(visit),
    patient: toPatient(findPatient(visit.patientId), { clinical: true }),
    imagingRequests: requests.map(toImagingRequest),
    images,
    analysis: analysis ? toAnalysis(analysis) : null,
    diagnosis,
    report,
    prescription,
    nextSteps: [
      step('xray_ordered', requests[0]?.requestedAt, true),
      step('xray_uploaded', images[0]?.uploadedAt, true),
      step('ai_completed', analysis?.completedAt, true),
      step(
        'review_xray',
        images.length && images.every((i) => i.reviewedByDoctor) ? images[0]!.uploadedAt : null,
        true,
      ),
      step('diagnosis', diagnosis && !diagnosis.isDraft ? diagnosis.savedAt : null),
      step('report', report && !report.isDraft ? report.savedAt : null),
      step('prescription', prescription?.savedAt, true),
      step('complete', visit.completedAt),
    ],
  }
}

export const clinicalRoutes = [
  route('GET', '/visits/{id}/case', ['doctor'], ({ params }) =>
    ok(caseBundle(findVisit(params.id!))),
  ),

  route('PUT', '/visits/{id}/diagnosis', ['doctor'], ({ params, body, user }) => {
    const input = body as DiagnosisInput
    if (!input.isDraft) {
      const required = ['primaryDiagnosis', 'clinicalFindings', 'disposition']
      if (hasAiResult(params.id!)) required.push('aiComparison')
      requireFields(input, required)
    }
    const visit = ownCase(params.id!, user!)
    const diagnosis: DiagnosisRow = {
      ...input,
      // With no AI result there is nothing to agree or disagree with.
      aiComparison: hasAiResult(visit.id) ? input.aiComparison : undefined,
      id: ofVisit(db().diagnoses, visit.id)?.id ?? newId(),
      visitId: visit.id,
      doctor: user!.name,
      savedAt: new Date().toISOString(),
    }
    useDb.getState().update((d) => ({ diagnoses: upsert(d.diagnoses, diagnosis) }))
    saveVisit(
      visit.id,
      { disposition: input.disposition ?? null },
      input.isDraft ? undefined : { key: 'diagnosis_saved', by: user!.name },
    )
    return ok(diagnosis)
  }),

  route('GET', '/diagnoses/codes', ['doctor'], ({ query }) =>
    ok(matching(CODES, query.search, (c) => `${c.code} ${c.label}`)),
  ),

  route('PUT', '/visits/{id}/report', ['doctor'], ({ params, body, user }) => {
    const input = body as ReportInput
    if (!input.isDraft) requireFields(input, ['findingsAndPlan'])
    const visit = ownCase(params.id!, user!)
    const report: ReportRow = {
      ...input,
      id: ofVisit(db().reports, visit.id)?.id ?? newId(),
      visitId: visit.id,
      visitCode: visit.visitCode,
      doctor: user!.name,
      savedAt: new Date().toISOString(),
      pdfUrl: null,
    }
    useDb.getState().update((d) => ({ reports: upsert(d.reports, report) }))
    if (!input.isDraft) saveVisit(visit.id, {}, { key: 'report_saved', by: user!.name })
    return ok(report)
  }),

  route('PUT', '/visits/{id}/prescription', ['doctor'], ({ params, body, user }) => {
    const input = body as PrescriptionInput
    if (!input.medications?.length) {
      throw invalid('Add at least one medication', { medications: 'required' })
    }
    const visit = ownCase(params.id!, user!)
    const { allergies } = findPatient(visit.patientId)
    const prescription: PrescriptionRow = {
      ...input,
      id: ofVisit(db().prescriptions, visit.id)?.id ?? newId(),
      visitId: visit.id,
      visitCode: visit.visitCode,
      doctor: user!.name,
      savedAt: new Date().toISOString(),
      allergyWarning:
        allergies && !/^no\b/i.test(allergies) ? `Allergy on record: ${allergies}` : null,
      pdfUrl: null,
    }
    useDb.getState().update((d) => ({ prescriptions: upsert(d.prescriptions, prescription) }))
    return ok(prescription)
  }),

  route('GET', '/medications', ['doctor'], ({ query }) =>
    ok(matching(MEDICATIONS, query.search, (m) => m)),
  ),

  // The X-ray is optional: a case without one is completed with no priority.
  route('POST', '/visits/{id}/complete', ['doctor'], ({ params, user }) => {
    const visit = ownCase(params.id!, user!)
    const diagnosis = ofVisit(db().diagnoses, visit.id)
    const report = ofVisit(db().reports, visit.id)
    const missing: Record<string, string> = {}
    if (!diagnosis || diagnosis.isDraft) missing.diagnosis = 'required'
    if (!report || report.isDraft) missing.report = 'required'
    if (!diagnosis?.disposition) missing.disposition = 'required'
    // A diagnosis from the first exam was written before the AI answered.
    if (diagnosis && !diagnosis.isDraft && hasAiResult(visit.id) && !diagnosis.aiComparison) {
      missing.aiComparison = 'required'
    }
    if (Object.keys(missing).length) throw invalid('The case is not ready to complete', missing)
    const completedAt = new Date().toISOString()
    const next = saveVisit(
      visit.id,
      { status: 'completed', completedAt, disposition: diagnosis!.disposition! },
      { key: 'completed', by: user!.name, at: completedAt },
    )
    notify(
      { role: 'receptionist' },
      {
        type: 'visit_stage_changed',
        title: 'Visit completed',
        body: `${findPatient(visit.patientId).fullName} · ${visit.visitCode} was completed.`,
        link: `/visits/${visit.id}`,
      },
    )
    logActivity(user, 'clinical', `Completed visit ${visit.visitCode}`)
    return ok(toVisit(next))
  }),
]
