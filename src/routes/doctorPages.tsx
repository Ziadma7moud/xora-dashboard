import type { RouteObject } from 'react-router'
import { CaseLayout } from '@/features/doctor/case/CaseLayout'
import { CompleteCasePage } from '@/features/doctor/case/CompleteCasePage'
import { DiagnosisPage } from '@/features/doctor/case/DiagnosisPage'
import { HistoryPage } from '@/features/doctor/case/HistoryPage'
import { OverviewPage } from '@/features/doctor/case/OverviewPage'
import { PatientInfoPage } from '@/features/doctor/case/PatientInfoPage'
import { PrescriptionPage } from '@/features/doctor/case/PrescriptionPage'
import { ReportPage } from '@/features/doctor/case/ReportPage'
import { RequestXrayPage } from '@/features/doctor/case/RequestXrayPage'
import { XrayPage } from '@/features/doctor/case/XrayPage'
import { AssignedCasesPage } from '@/features/doctor/cases/AssignedCasesPage'
import { DoctorQueuePage } from '@/features/doctor/queue/DoctorQueuePage'
import { PriorityDetailsPage } from '@/features/doctor/queue/PriorityDetailsPage'
import type { RouteHandle } from '@/layouts/AppShell'

/** "Assigned Cases / ER-2026-00418 / Diagnosis" */
const caseCrumb = (tab?: string): RouteHandle => ({
  breadcrumb: (p, labels) => [
    'Assigned Cases',
    labels[`visit:${p.visitId}`] ?? '…',
    ...(tab ? [tab] : []),
  ],
})

/** Doctor pages under `/doctor`, besides the dashboard and the shared pages. */
export const doctorPages: RouteObject[] = [
  { path: 'queue', element: <DoctorQueuePage /> },
  {
    path: 'queue/:visitId',
    element: <PriorityDetailsPage />,
    handle: {
      breadcrumb: (p, labels) => ['Priority Queue', labels[`patient:${p.visitId}`] ?? '…'],
    } satisfies RouteHandle,
  },
  { path: 'cases', element: <AssignedCasesPage /> },
  {
    path: 'cases/:visitId',
    element: <CaseLayout />,
    children: [
      { index: true, element: <OverviewPage />, handle: caseCrumb() },
      { path: 'patient', element: <PatientInfoPage />, handle: caseCrumb('Patient information') },
      { path: 'history', element: <HistoryPage />, handle: caseCrumb('Medical history') },
      { path: 'xray', element: <XrayPage />, handle: caseCrumb('X-ray & AI') },
      { path: 'diagnosis', element: <DiagnosisPage />, handle: caseCrumb('Diagnosis') },
      { path: 'report', element: <ReportPage />, handle: caseCrumb('Medical report') },
      { path: 'prescription', element: <PrescriptionPage />, handle: caseCrumb('Prescription') },
      { path: 'complete', element: <CompleteCasePage />, handle: caseCrumb('Complete case') },
      { path: 'request-xray', element: <RequestXrayPage />, handle: caseCrumb('Request X-ray') },
    ],
  },
]
