import type { RouteObject } from 'react-router'
import { AssignedCasesPage } from '@/features/doctor/cases/AssignedCasesPage'
import { DoctorQueuePage } from '@/features/doctor/queue/DoctorQueuePage'
import { PriorityDetailsPage } from '@/features/doctor/queue/PriorityDetailsPage'
import type { RouteHandle } from '@/layouts/AppShell'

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
]
