import type { AppNotification, Patient, Staff, Visit } from '@/types/models'
import type { Role } from '@/types/domain'

/**
 * Seed data for the mock DB. Names, IDs, exams and statuses come from the Figma screens
 * (role dashboards, notification panel, design-system samples). Values Figma does not show
 * (most ages, phone numbers, some visit IDs) are filled in and marked "assumed".
 */

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString()

export const seedStaff: Staff[] = [
  { id: 'st-karim', name: 'Dr. Karim Adel', email: 'karim.adel@xora-hospital.eg', role: 'doctor', title: 'Emergency Physician', department: 'Emergency', status: 'active', lastActive: 'Today, 09:12' },
  { id: 'st-mona', name: 'Mona Fathy', email: 'mona.fathy@xora-hospital.eg', role: 'receptionist', title: 'Receptionist', department: 'Emergency', status: 'active', lastActive: 'Today, 09:40' },
  // e-mail assumed (same pattern as the Figma addresses)
  { id: 'st-omar', name: 'Omar Nabil', email: 'omar.nabil@xora-hospital.eg', role: 'radiology', title: 'Radiology Technician', department: 'Radiology', status: 'active', lastActive: 'Today, 10:42' },
  { id: 'st-sara', name: 'Sara Mahmoud', email: 'sara.mahmoud@xora-hospital.eg', role: 'admin', title: 'System Administrator', department: 'IT', status: 'active', lastActive: 'Today, 10:31' },
  { id: 'st-salma', name: 'Dr. Salma Nour', email: 'salma.nour@xora-hospital.eg', role: 'doctor', title: 'Emergency Physician', department: 'Emergency', status: 'active', lastActive: 'Today, 08:05' },
]

/** Login accounts from CLAUDE.md (password for all: Xora@2026). */
export const seedAccounts: { email: string; password: string; staffId: string }[] = [
  { email: 'reception@xora.com', password: 'Xora@2026', staffId: 'st-mona' },
  { email: 'radiology@xora.com', password: 'Xora@2026', staffId: 'st-omar' },
  { email: 'doctor@xora.com', password: 'Xora@2026', staffId: 'st-karim' },
  { email: 'admin@xora.com', password: 'Xora@2026', staffId: 'st-sara' },
]

const phone = '01X XXXX XXXX' // Figma masks phone numbers

export const seedPatients: Patient[] = [
  { id: 'PT-004182', name: 'Mona Said', age: 34, sex: 'Female', phone, missing: [], registeredAt: minutesAgo(40) },
  { id: 'PT-004183', name: 'Nour Hassan', age: 29, sex: 'Female', phone, missing: [], registeredAt: minutesAgo(35) },
  { id: 'PT-004184', name: 'Youssef Ali', age: 41, sex: 'Male', phone, missing: [], registeredAt: minutesAgo(60) },
  { id: 'PT-004185', name: 'Karim Fouad', age: 52, sex: 'Male', phone, missing: [], registeredAt: minutesAgo(75) },
  { id: 'PT-004186', name: 'Hana Said', age: 23, sex: 'Female', phone, missing: [], registeredAt: minutesAgo(80) },
  { id: 'PT-004187', name: 'Salma Ibrahim', age: 38, sex: 'Female', phone, missing: ['Emergency contact'], registeredAt: minutesAgo(90) },
  { id: 'PT-004188', name: 'Omar Khaled', age: 31, sex: 'Male', phone, missing: [], registeredAt: minutesAgo(52) },
  { id: 'PT-004189', name: 'Adel Ahmed', age: 45, sex: 'Male', phone, missing: [], registeredAt: minutesAgo(38) },
  { id: 'PT-004190', name: 'Laila Ali', age: 27, sex: 'Female', phone, missing: ['Contact number'], registeredAt: minutesAgo(19) },
  { id: 'PT-004191', name: 'Mona Adel', age: 36, sex: 'Female', phone, missing: [], registeredAt: minutesAgo(2) },
  { id: 'PT-004192', name: 'Laila Mostafa', age: 19, sex: 'Female', phone, missing: ['Contact number'], registeredAt: minutesAgo(12) },
  { id: 'PT-004193', name: 'Ahmed Samir', age: 50, sex: 'Male', phone, missing: [], registeredAt: minutesAgo(8) },
  { id: 'PT-004194', name: 'Youssef Adel', age: 27, sex: 'Male', phone, missing: [], registeredAt: minutesAgo(120) },
]

export const seedVisits: Visit[] = [
  { id: 'ER-2026-00418', patientId: 'PT-004182', complaint: 'Left wrist pain after a fall', priority: 'critical', status: 'waiting', arrivedAt: minutesAgo(18), exam: 'Wrist X-ray', views: 'AP + Lateral · Left', assignedDoctorId: 'st-karim' },
  { id: 'ER-2026-00419', patientId: 'PT-004183', complaint: 'Chest pain after a car accident', priority: 'critical', status: 'being-reviewed', arrivedAt: minutesAgo(12), exam: 'Chest X-ray', views: 'PA', assignedDoctorId: 'st-karim' },
  { id: 'ER-2026-00420', patientId: 'PT-004186', complaint: 'Wrist pain', priority: 'normal', status: 'ai-completed', arrivedAt: minutesAgo(70), exam: 'Wrist X-ray', views: 'AP + Lateral', assignedDoctorId: 'st-karim' },
  { id: 'ER-2026-00421', patientId: 'PT-004188', complaint: 'Ankle injury', priority: 'urgent', status: 'called', arrivedAt: minutesAgo(9), exam: 'Ankle X-ray', views: '2 views', assignedDoctorId: 'st-karim' },
  { id: 'ER-2026-00422', patientId: 'PT-004184', complaint: 'Chest pain', priority: 'urgent', status: 'ai-processing', arrivedAt: minutesAgo(45), exam: 'Chest X-ray', views: 'PA', assignedDoctorId: 'st-karim' },
  { id: 'ER-2026-00423', patientId: 'PT-004185', complaint: 'Forearm injury', priority: 'urgent', status: 'ai-failed', arrivedAt: minutesAgo(65), exam: 'Forearm X-ray', views: 'AP + Lateral', assignedDoctorId: 'st-karim' },
  { id: 'ER-2026-00425', patientId: 'PT-004189', complaint: 'Hand pain', priority: 'normal', status: 'waiting', arrivedAt: minutesAgo(6), exam: 'Hand X-ray', views: 'PA', assignedDoctorId: 'st-karim' },
  { id: 'ER-2026-00428', patientId: 'PT-004192', complaint: 'Knee pain', priority: 'normal', status: 'imaging-pending', arrivedAt: minutesAgo(3), exam: 'Knee X-ray', views: 'AP' },
  { id: 'ER-2026-00430', patientId: 'PT-004193', complaint: 'Shoulder pain', priority: null, status: 'imaging-pending', arrivedAt: minutesAgo(4) },
  { id: 'ER-2026-00432', patientId: 'PT-004191', complaint: 'Ankle pain', priority: null, status: 'imaging-pending', arrivedAt: minutesAgo(2) },
]

const note = (role: Role, n: Omit<AppNotification, 'id' | 'role' | 'createdAt'> & { minutes: number }): AppNotification => {
  const { minutes, ...rest } = n
  return { ...rest, role, id: `${role}-${n.title}-${minutes}`, createdAt: minutesAgo(minutes) }
}

/** Receptionist items are the Figma "Overlay / Receptionist / Notifications panel"; others follow their dashboards. */
export const seedNotifications: AppNotification[] = [
  note('receptionist', { kind: 'critical', title: 'Waiting time exceeded', message: 'Mona Said · ER-2026-00418 has passed the allowed waiting time.', read: false, minutes: 2 }),
  note('receptionist', { kind: 'urgent', title: 'Patient called', message: 'Omar Khaled was called by the doctor.', read: false, minutes: 2 }),
  note('receptionist', { kind: 'attention', title: 'Information missing', message: 'Salma Ibrahim — emergency contact is missing.', read: false, minutes: 2 }),
  note('receptionist', { kind: 'info', title: 'Visit created', message: 'Laila Mostafa was added to the priority queue.', read: true, minutes: 60 }),

  note('doctor', { kind: 'critical', title: 'Waiting time exceeded', message: 'Mona Said · ER-2026-00418 has passed the allowed waiting time.', read: false, minutes: 2 }),
  note('doctor', { kind: 'normal', title: 'AI analysis completed', message: 'Omar Khaled · ER-2026-00421 — Ankle X-ray is ready for review.', read: false, minutes: 5 }),
  note('doctor', { kind: 'attention', title: 'AI analysis failed', message: 'Karim Fouad · ER-2026-00423 — review the image manually.', read: false, minutes: 9 }),
  note('doctor', { kind: 'info', title: 'Case completed', message: 'Youssef Adel · ER-2026-00425 was marked completed.', read: true, minutes: 60 }),

  note('radiology', { kind: 'critical', title: 'New critical imaging request', message: 'Mona Said · ER-2026-00418 — Wrist X-ray · AP + Lateral.', read: false, minutes: 2 }),
  note('radiology', { kind: 'attention', title: 'Upload interrupted', message: 'chest_pa.jpg for Nour Hassan was not saved.', read: false, minutes: 4 }),
  note('radiology', { kind: 'attention', title: 'AI analysis failed', message: 'Karim Fouad · Forearm X-ray — retry or escalate.', read: false, minutes: 10 }),
  note('radiology', { kind: 'info', title: 'AI analysis completed', message: 'Hana Said · Wrist X-ray — doctor notified.', read: true, minutes: 60 }),

  note('admin', { kind: 'critical', title: 'Account locked', message: 'Dr. Karim Adel — 5 failed sign-ins in 10 min.', read: false, minutes: 3 }),
  note('admin', { kind: 'attention', title: 'AI analysis slower than usual', message: 'Average time is 5.4 min (usual: 2 min).', read: false, minutes: 15 }),
  note('admin', { kind: 'attention', title: 'Pending invites', message: '3 invited staff have not signed in yet.', read: false, minutes: 30 }),
  note('admin', { kind: 'info', title: 'Role changed', message: 'Role changed for Dr. Salma Nour.', read: true, minutes: 70 }),
]
