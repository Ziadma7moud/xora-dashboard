import type { Priority } from '@/types/domain'
import type { Staff, StaffProfile, UploadAlert, Visit } from '@/types/models'

/**
 * Seed data for the mock DB. Names, IDs, exams and statuses come from the Figma screens
 * (role dashboards, notification panel, design-system samples). Values Figma does not show
 * (most ages, phone numbers, some visit IDs) are filled in and marked "assumed".
 */

const secondsAgo = (s: number) => new Date(Date.now() - s * 1000).toISOString()
const minutesAgo = (m: number) => secondsAgo(m * 60)

/** Today at hh:mm local time, for "Today, 07:52"-style values. */
const todayAt = (hours: number, minutes: number) => {
  const d = new Date()
  d.setHours(hours, minutes, 0, 0)
  return d.toISOString()
}

type ProfileSeed = Pick<StaffProfile, 'staffId' | 'phone' | 'department' | 'shift' | 'joinedAt'>

/** My Profile values from Figma (4026:7619, 4036:17536, 4044:22301, 4053:31413). */
const profile = (p: ProfileSeed): StaffProfile => ({
  ...p,
  language: 'English',
  lastLoginAt: todayAt(7, 52),
  sessionDevice: 'Chrome on Windows',
  passwordChangedAt: minutesAgo(32 * 24 * 60),
  updatedAt: '2026-10-12T09:00:00.000Z',
})

export const seedStaff: Staff[] = [
  {
    id: 'st-karim',
    name: 'Dr. Karim Adel',
    email: 'karim.adel@xora-hospital.eg',
    role: 'doctor',
    title: 'Emergency Physician',
    department: 'Emergency',
    status: 'active',
    lastActive: 'Today, 09:12',
    profile: profile({
      staffId: 'EMP-0315',
      phone: '012 3456 7890',
      department: 'Emergency Medicine',
      shift: 'Day · 08:00–20:00',
      joinedAt: '2021-01-10',
    }),
  },
  {
    id: 'st-mona',
    name: 'Mona Fathy',
    email: 'mona.fathy@xora-hospital.eg',
    role: 'receptionist',
    title: 'Receptionist',
    department: 'Emergency',
    status: 'active',
    lastActive: 'Today, 09:40',
    profile: profile({
      staffId: 'EMP-1042',
      phone: '010 1234 5678',
      department: 'Emergency · Reception',
      shift: 'Morning · 08:00–16:00',
      joinedAt: '2023-02-14',
    }),
  },
  {
    id: 'st-omar',
    name: 'Omar Nabil',
    email: 'omar.nabil@xora-hospital.eg',
    role: 'radiology',
    title: 'Radiology Technician',
    department: 'Radiology',
    status: 'active',
    lastActive: 'Today, 10:42',
    profile: profile({
      staffId: 'EMP-2087',
      phone: '011 2345 6789',
      department: 'Radiology · Emergency',
      shift: 'Day · 07:00–15:00',
      joinedAt: '2022-09-03',
    }),
  },
  {
    id: 'st-sara',
    name: 'Sara Mahmoud',
    email: 'sara.mahmoud@xora-hospital.eg',
    role: 'admin',
    title: 'System Administrator',
    department: 'IT',
    status: 'active',
    lastActive: 'Today, 10:31',
    profile: profile({
      staffId: 'EMP-0021',
      phone: '010 9876 5432',
      department: 'IT & Operations',
      shift: 'Office · 09:00–17:00',
      joinedAt: '2020-06-01',
    }),
  },
  // Not a login account — profile values assumed.
  {
    id: 'st-salma',
    name: 'Dr. Salma Nour',
    email: 'salma.nour@xora-hospital.eg',
    role: 'doctor',
    title: 'Emergency Physician',
    department: 'Emergency',
    status: 'active',
    lastActive: 'Today, 08:05',
    profile: profile({
      staffId: 'EMP-0322',
      phone: '012 4567 8901',
      department: 'Emergency Medicine',
      shift: 'Day · 08:00–20:00',
      joinedAt: '2022-04-17',
    }),
  },
]

/** Login accounts from CLAUDE.md (password for all: Xora@2026). */
export const seedAccounts: { email: string; password: string; staffId: string }[] = [
  { email: 'reception@xora.com', password: 'Xora@2026', staffId: 'st-mona' },
  { email: 'radiology@xora.com', password: 'Xora@2026', staffId: 'st-omar' },
  { email: 'doctor@xora.com', password: 'Xora@2026', staffId: 'st-karim' },
  { email: 'admin@xora.com', password: 'Xora@2026', staffId: 'st-sara' },
]

export { seedPatients } from './seedPatients'

/** A visit the doctor already closed today. */
const completed = (
  id: string,
  patientId: string,
  complaint: string,
  priority: Priority,
  arrived: number,
  closed: number,
): Visit => ({
  id,
  patientId,
  complaint,
  priority,
  status: 'completed',
  arrivedAt: minutesAgo(arrived),
  uploadedAt: minutesAgo(arrived - 8),
  completedAt: minutesAgo(closed),
  assignedDoctorId: 'st-karim',
})

/** A visit closed on an earlier day (local date-time `YYYY-MM-DDTHH:mm`), seen for about 40 minutes. */
const past = (
  id: string,
  patientId: string,
  complaint: string,
  priority: Priority,
  arrived: string,
): Visit => ({
  id,
  patientId,
  complaint,
  priority,
  status: 'completed',
  arrivedAt: new Date(arrived).toISOString(),
  uploadedAt: new Date(new Date(arrived).getTime() + 10 * 60_000).toISOString(),
  completedAt: new Date(new Date(arrived).getTime() + 40 * 60_000).toISOString(),
  assignedDoctorId: 'st-karim',
})

/**
 * Active visits give the dashboard's "Active Visits 6 / Critical cases 2" and the queue timers Figma shows at load:
 * "Overdue +04:12", "Seen after 01:40", "09:30 waiting", "12:45 waiting". The 9 completed visits are assumed.
 */
const visits: Visit[] = [
  completed('ER-2026-00409', 'PT-004104', 'Ankle sprain', 'normal', 128, 96),
  completed('ER-2026-00410', 'PT-004103', 'Finger injury', 'normal', 124, 98),
  completed('ER-2026-00411', 'PT-004196', 'Hip pain after a fall', 'critical', 120, 100),
  completed('ER-2026-00412', 'PT-004102', 'Shoulder pain', 'urgent', 116, 88),
  completed('ER-2026-00413', 'PT-004195', 'Wrist pain', 'normal', 112, 70),
  completed('ER-2026-00414', 'PT-004101', 'Knee injury', 'urgent', 105, 66),
  completed('ER-2026-00415', 'PT-004194', 'Elbow pain', 'normal', 100, 58),
  completed('ER-2026-00416', 'PT-004171', 'Forearm pain', 'urgent', 94, 40),
  completed('ER-2026-00417', 'PT-004193', 'Back pain after lifting', 'normal', 90, 30),
  // Mona Said's earlier visits (Patient details / already in the active queue, 2533:26662).
  past(
    'ER-2026-00112',
    'PT-004182',
    'Severe pain and swelling in the right arm',
    'urgent',
    '2026-03-12T11:20',
  ),
  past(
    'ER-2026-00301',
    'PT-004182',
    'Right ankle injury after a fall',
    'normal',
    '2026-10-02T16:05',
  ),
  {
    id: 'ER-2026-00418',
    patientId: 'PT-004182',
    complaint: 'Left wrist pain after a fall',
    priority: 'critical',
    status: 'waiting',
    arrivedAt: secondsAgo(552),
    uploadedAt: secondsAgo(400),
    exam: 'Wrist X-ray',
    views: 'AP + Lateral · Left',
    bodyPart: 'Distal radius / wrist',
    clinicalNote:
      'Fall on outstretched hand about 1 hour ago. Swelling and pain over the left wrist. Rule out distal radius fracture.',
    positioning:
      'Patient is in a wheelchair. Assist with positioning; avoid forcing wrist extension.',
    verification: { at: secondsAgo(470), by: 'st-omar' },
    assignedDoctorId: 'st-karim',
  },
  {
    id: 'ER-2026-00419',
    patientId: 'PT-004183',
    complaint: 'Chest pain after a car accident',
    priority: 'critical',
    status: 'being-reviewed',
    arrivedAt: secondsAgo(480),
    uploadedAt: secondsAgo(430),
    reviewStartedAt: secondsAgo(380),
    exam: 'Chest X-ray',
    views: 'PA view',
    assignedDoctorId: 'st-karim',
  },
  {
    id: 'ER-2026-00420',
    patientId: 'PT-004186',
    complaint: 'Wrist pain',
    priority: 'normal',
    status: 'ai-completed',
    arrivedAt: minutesAgo(70),
    uploadedAt: minutesAgo(20),
    exam: 'Wrist X-ray',
    views: 'AP + Lateral',
    assignedDoctorId: 'st-karim',
  },
  {
    id: 'ER-2026-00421',
    patientId: 'PT-004188',
    complaint: 'Ankle injury',
    priority: 'urgent',
    status: 'called',
    arrivedAt: secondsAgo(570),
    uploadedAt: secondsAgo(450),
    exam: 'Ankle X-ray',
    views: 'AP + Lateral · Right',
    assignedDoctorId: 'st-karim',
  },
  {
    id: 'ER-2026-00422',
    patientId: 'PT-004184',
    complaint: 'Chest pain',
    priority: 'urgent',
    status: 'ai-processing',
    arrivedAt: minutesAgo(45),
    uploadedAt: minutesAgo(2),
    exam: 'Chest X-ray',
    views: 'PA view',
    assignedDoctorId: 'st-karim',
  },
  {
    id: 'ER-2026-00423',
    patientId: 'PT-004185',
    complaint: 'Forearm injury',
    priority: 'urgent',
    status: 'ai-failed',
    arrivedAt: minutesAgo(65),
    uploadedAt: minutesAgo(35),
    exam: 'Forearm X-ray',
    views: 'AP + Lateral · Left',
    assignedDoctorId: 'st-karim',
  },
  {
    id: 'ER-2026-00425',
    patientId: 'PT-004189',
    complaint: 'Hand pain',
    priority: 'normal',
    status: 'waiting',
    arrivedAt: secondsAgo(765),
    uploadedAt: secondsAgo(600),
    exam: 'Hand X-ray',
    views: 'PA view · Right',
    assignedDoctorId: 'st-karim',
  },
  {
    id: 'ER-2026-00428',
    patientId: 'PT-004192',
    complaint: 'Knee pain',
    priority: 'normal',
    status: 'imaging-pending',
    arrivedAt: minutesAgo(3),
    exam: 'Knee X-ray',
    views: 'AP view · Left',
    assignedDoctorId: 'st-karim',
  },
  {
    id: 'ER-2026-00430',
    patientId: 'PT-004193',
    complaint: 'Shoulder pain',
    priority: null,
    status: 'imaging-pending',
    arrivedAt: minutesAgo(4),
    exam: 'Shoulder X-ray',
    views: 'AP + Lateral',
  },
  {
    id: 'ER-2026-00432',
    patientId: 'PT-004191',
    complaint: 'Ankle pain',
    priority: null,
    status: 'imaging-pending',
    arrivedAt: minutesAgo(2),
    exam: 'Ankle X-ray',
    views: 'AP + Lateral',
  },
]

/** Every seeded visit was created at the reception desk by Mona Fathy (Figma "Created by"). */
export const seedVisits: Visit[] = visits.map((v) => ({ createdBy: 'st-mona', ...v }))

export { seedNotifications } from './seedNotifications'

/**
 * Radiology dashboard "Upload alerts" (4030:9322). Figma names Nour Hassan, whose visit is already
 * with the doctor in the shared data, so the alert belongs to a request that is still pending.
 */
export const seedUploadAlerts: UploadAlert[] = [
  {
    id: 'ua-1',
    visitId: 'ER-2026-00428',
    fileName: 'knee_ap.jpg',
    createdAt: minutesAgo(1),
  },
]
