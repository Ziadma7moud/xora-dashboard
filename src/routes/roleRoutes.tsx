import type { ReactNode } from 'react'
import { Navigate, type RouteObject } from 'react-router'
import { navigation } from '@/config/navigation'
import { roles } from '@/config/roles'
import { AdminDashboardPage } from '@/features/admin/dashboard/AdminDashboardPage'
import { AddStaffPage } from '@/features/admin/staff/AddStaffPage'
import { ActivityPage } from '@/features/admin/activity/ActivityPage'
import { ReportsPage } from '@/features/admin/reports/ReportsPage'
import { SettingsPage } from '@/features/admin/settings/SettingsPage'
import { DepartmentsPage } from '@/features/admin/departments/DepartmentsPage'
import { RolesPage } from '@/features/admin/roles/RolesPage'
import { EditStaffPage } from '@/features/admin/staff/EditStaffPage'
import { StaffDetailsPage } from '@/features/admin/staff/StaffDetailsPage'
import { crumbKey } from '@/features/admin/staff/useStaffMember'
import { UserManagementPage } from '@/features/admin/users/UserManagementPage'
import { DoctorDashboardPage } from '@/features/doctor/dashboard/DoctorDashboardPage'
import { AiAnalysisPage } from '@/features/radiology/analysis/AiAnalysisPage'
import { RadiologyDashboardPage } from '@/features/radiology/dashboard/RadiologyDashboardPage'
import { ImagingHistoryPage } from '@/features/radiology/history/ImagingHistoryPage'
import { ImagingRequestDetailsPage } from '@/features/radiology/request/ImagingRequestDetailsPage'
import { PatientVerificationPage } from '@/features/radiology/request/PatientVerificationPage'
import { ImagingRequestsPage } from '@/features/radiology/requests/ImagingRequestsPage'
import { XrayUploadPage } from '@/features/radiology/upload/XrayUploadPage'
import { ReceptionDashboardPage } from '@/features/reception/dashboard/ReceptionDashboardPage'
import { PatientDetailsPage } from '@/features/reception/patients/details/PatientDetailsPage'
import { EditPatientPage } from '@/features/reception/patients/edit/EditPatientPage'
import { PatientListPage } from '@/features/reception/patients/list/PatientListPage'
import { RegisterPatientPage } from '@/features/reception/patients/register/RegisterPatientPage'
import { ReceptionQueuePage } from '@/features/reception/queue/ReceptionQueuePage'
import { CreateVisitPage } from '@/features/reception/visits/create/CreateVisitPage'
import { VisitDetailsPage } from '@/features/reception/visits/details/VisitDetailsPage'
import { EmergencyVisitsPage } from '@/features/reception/visits/list/EmergencyVisitsPage'
import { NotificationsPage } from '@/features/shared/notifications/NotificationsPage'
import { PlaceholderPage } from '@/features/shared/PlaceholderPage'
import { ChangePasswordPage } from '@/features/shared/profile/ChangePasswordPage'
import { EditProfilePage } from '@/features/shared/profile/EditProfilePage'
import { ProfilePage } from '@/features/shared/profile/ProfilePage'
import { AppShell, type RouteHandle } from '@/layouts/AppShell'
import type { Role } from '@/types/domain'
import { doctorPages } from './doctorPages'
import { RequireRole } from './guards'

/** Built role dashboards; the others keep a placeholder until their Figma page is built. */
const dashboards: Partial<Record<Role, ReactNode>> = {
  receptionist: <ReceptionDashboardPage />,
  radiographer: <RadiologyDashboardPage />,
  doctor: <DoctorDashboardPage />,
  admin: <AdminDashboardPage />,
}

/** Built pages per role. They replace the nav placeholder with the same path. */
const rolePages: Partial<Record<Role, RouteObject[]>> = {
  receptionist: [
    { path: 'patients', element: <PatientListPage /> },
    {
      path: 'patients/search',
      element: <PatientListPage mode="search" />,
      handle: { breadcrumb: ['Patient Management', 'Search'] } satisfies RouteHandle,
    },
    { path: 'patients/new', element: <RegisterPatientPage /> },
    { path: 'patients/:patientId', element: <PatientDetailsPage /> },
    { path: 'patients/:patientId/edit', element: <EditPatientPage /> },
    { path: 'visits', element: <EmergencyVisitsPage /> },
    { path: 'queue', element: <ReceptionQueuePage /> },
    {
      path: 'visits/new',
      element: <CreateVisitPage />,
      handle: { breadcrumb: ['Emergency Visits', 'Create ER visit'] } satisfies RouteHandle,
    },
    {
      path: 'visits/:visitId',
      element: <VisitDetailsPage />,
      handle: { breadcrumb: ['Emergency Visits', 'Visit details'] } satisfies RouteHandle,
    },
  ],
  doctor: doctorPages,
  admin: [
    { path: 'users', element: <UserManagementPage /> },
    { path: 'roles', element: <RolesPage /> },
    { path: 'departments', element: <DepartmentsPage /> },
    { path: 'activity', element: <ActivityPage /> },
    { path: 'reports', element: <ReportsPage /> },
    { path: 'settings', element: <SettingsPage /> },
    {
      path: 'users/new',
      element: <AddStaffPage />,
      handle: { breadcrumb: ['User Management', 'Add staff member'] } satisfies RouteHandle,
    },
    {
      path: 'users/:userId/edit',
      element: <EditStaffPage />,
      handle: {
        breadcrumb: (p, labels) => [
          'User Management',
          labels[crumbKey(p.userId ?? '')] ?? '…',
          'Edit',
        ],
      } satisfies RouteHandle,
    },
    {
      path: 'users/:userId',
      element: <StaffDetailsPage />,
      handle: {
        breadcrumb: (p, labels) => ['User Management', labels[crumbKey(p.userId ?? '')] ?? '…'],
      } satisfies RouteHandle,
    },
  ],
  radiographer: [
    { path: 'requests', element: <ImagingRequestsPage /> },
    { path: 'history', element: <ImagingHistoryPage /> },
    {
      path: 'requests/:requestId',
      element: <ImagingRequestDetailsPage />,
      handle: {
        breadcrumb: (p, labels) => ['Imaging Requests', labels[p.requestId ?? ''] ?? '…'],
      } satisfies RouteHandle,
    },
    {
      path: 'requests/:requestId/verify',
      element: <PatientVerificationPage />,
      handle: {
        breadcrumb: (p, labels) => [
          'Imaging Requests',
          labels[p.requestId ?? ''] ?? '…',
          'Verify patient',
        ],
      } satisfies RouteHandle,
    },
    {
      path: 'requests/:requestId/upload',
      element: <XrayUploadPage />,
      handle: {
        breadcrumb: (p, labels) => [
          'Imaging Requests',
          labels[p.requestId ?? ''] ?? '…',
          'Upload X-ray',
        ],
      } satisfies RouteHandle,
    },
    {
      path: 'requests/:requestId/ai',
      element: <AiAnalysisPage />,
      handle: {
        breadcrumb: (p, labels) => [
          'Imaging Requests',
          labels[p.requestId ?? ''] ?? '…',
          'AI analysis',
        ],
      } satisfies RouteHandle,
    },
  ],
}

/** Pages identical for every role (Notifications, My Profile, Edit profile, Change password). */
const sharedPages = (role: Role): RouteObject[] => [
  { path: 'notifications', element: <NotificationsPage role={role} /> },
  { path: 'profile', element: <ProfilePage /> },
  {
    path: 'profile/edit',
    element: <EditProfilePage />,
    handle: { breadcrumb: ['My Profile', 'Edit profile'] } satisfies RouteHandle,
  },
  {
    path: 'profile/password',
    element: <ChangePasswordPage />,
    handle: { breadcrumb: ['My Profile', 'Change password'] } satisfies RouteHandle,
  },
]

/**
 * `/reception/*`, `/radiology/*`, `/doctor/*`, `/admin/*`: guard → shell → pages.
 * Each nav item gets a placeholder page until its Figma page is built.
 */
export function roleRoutes(role: Role): RouteObject {
  const base = roles[role].basePath
  const [dashboard, ...sections] = navigation[role]
  const pages = rolePages[role] ?? []
  const built = new Set(pages.map((page) => page.path))

  return {
    path: base,
    element: <RequireRole role={role} />,
    children: [
      {
        element: <AppShell role={role} />,
        children: [
          {
            index: true,
            element: dashboards[role] ?? <PlaceholderPage title={dashboard!.label} />,
          },
          ...pages,
          ...sections
            .map((item) => ({ item, path: item.to.slice(base.length + 1) }))
            .filter(({ path }) => !built.has(path))
            .map(({ item, path }) => ({
              path,
              element: <PlaceholderPage title={item.label} />,
            })),
          ...sharedPages(role),
          // Unknown URL inside a role → back to its dashboard.
          { path: '*', element: <Navigate to={base} replace /> },
        ],
      },
    ],
  }
}
