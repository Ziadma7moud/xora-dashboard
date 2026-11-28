import type { Priority } from '@/types/domain'
import type { Patient, Staff, StaffProfile, Visit } from '@/types/models'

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

const phone = '01X XXXX XXXX' // Figma masks phone numbers

/**
 * Registration times are relative to "now" so the Receptionist dashboard (2295:20700) reads like Figma:
 * the 4 newest are Mona Adel, Laila Ali, Adel Ahmed, Omar Khaled, and 15 patients were registered today.
 */
export const seedPatients: Patient[] = [
  {
    id: 'PT-004182',
    name: 'Mona Said',
    age: 34,
    sex: 'Female',
    phone,
    missing: [],
    registeredAt: minutesAgo(70),
  },
  {
    id: 'PT-004183',
    name: 'Nour Hassan',
    age: 29,
    sex: 'Female',
    phone,
    missing: [],
    registeredAt: minutesAgo(75),
  },
  {
    id: 'PT-004184',
    name: 'Youssef Ali',
    age: 41,
    sex: 'Male',
    phone,
    missing: [],
    registeredAt: minutesAgo(60),
  },
  {
    id: 'PT-004185',
    name: 'Karim Fouad',
    age: 52,
    sex: 'Male',
    phone,
    missing: [],
    registeredAt: minutesAgo(78),
  },
  {
    id: 'PT-004186',
    name: 'Hana Said',
    age: 23,
    sex: 'Female',
    phone,
    missing: [],
    registeredAt: minutesAgo(80),
  },
  {
    id: 'PT-004187',
    name: 'Salma Ibrahim',
    age: 38,
    sex: 'Female',
    phone,
    missing: ['Emergency contact'],
    registeredAt: minutesAgo(125),
  },
  {
    id: 'PT-004188',
    name: 'Omar Khaled',
    age: 31,
    sex: 'Male',
    phone,
    missing: [],
    registeredAt: minutesAgo(50),
  },
  {
    id: 'PT-004189',
    name: 'Adel Ahmed',
    age: 45,
    sex: 'Male',
    phone,
    missing: [],
    registeredAt: minutesAgo(36),
  },
  {
    id: 'PT-004190',
    name: 'Laila Ali',
    age: 27,
    sex: 'Female',
    phone,
    missing: ['Contact number'],
    registeredAt: minutesAgo(17),
  },
  {
    id: 'PT-004191',
    name: 'Mona Adel',
    age: 36,
    sex: 'Female',
    phone,
    missing: [],
    registeredAt: minutesAgo(2),
  },
  {
    id: 'PT-004192',
    name: 'Laila Mostafa',
    age: 19,
    sex: 'Female',
    phone,
    missing: ['Contact number'],
    registeredAt: minutesAgo(110),
  },
  {
    id: 'PT-004193',
    name: 'Ahmed Samir',
    age: 50,
    sex: 'Male',
    phone,
    missing: [],
    registeredAt: minutesAgo(95),
  },
  {
    id: 'PT-004194',
    name: 'Youssef Adel',
    age: 27,
    sex: 'Male',
    phone,
    missing: [],
    registeredAt: minutesAgo(130),
  },
  // Assumed (not in Figma): bring "Registered today" to 15.
  {
    id: 'PT-004195',
    name: 'Rana Tarek',
    age: 33,
    sex: 'Female',
    phone,
    missing: [],
    registeredAt: minutesAgo(140),
  },
  {
    id: 'PT-004196',
    name: 'Hassan Mahmoud',
    age: 61,
    sex: 'Male',
    phone,
    missing: [],
    registeredAt: minutesAgo(150),
  },
  // Assumed returning patients, registered on earlier days.
  {
    id: 'PT-004101',
    name: 'Dina Fawzy',
    age: 44,
    sex: 'Female',
    phone,
    missing: [],
    registeredAt: minutesAgo(3 * 24 * 60),
  },
  {
    id: 'PT-004102',
    name: 'Khaled Samy',
    age: 58,
    sex: 'Male',
    phone,
    missing: [],
    registeredAt: minutesAgo(5 * 24 * 60),
  },
  {
    id: 'PT-004103',
    name: 'Rania Adel',
    age: 25,
    sex: 'Female',
    phone,
    missing: [],
    registeredAt: minutesAgo(9 * 24 * 60),
  },
  {
    id: 'PT-004104',
    name: 'Mahmoud Zaki',
    age: 39,
    sex: 'Male',
    phone,
    missing: [],
    registeredAt: minutesAgo(12 * 24 * 60),
  },
]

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
  completedAt: minutesAgo(closed),
  assignedDoctorId: 'st-karim',
})

/**
 * Active visits give the dashboard's "Active Visits 6 / Critical cases 2" and the queue timers Figma shows at load:
 * "Overdue +04:12", "Seen after 01:40", "09:30 waiting", "12:45 waiting". The 9 completed visits are assumed.
 */
export const seedVisits: Visit[] = [
  completed('ER-2026-00409', 'PT-004104', 'Ankle sprain', 'normal', 128, 96),
  completed('ER-2026-00410', 'PT-004103', 'Finger injury', 'normal', 124, 98),
  completed('ER-2026-00411', 'PT-004196', 'Hip pain after a fall', 'critical', 120, 100),
  completed('ER-2026-00412', 'PT-004102', 'Shoulder pain', 'urgent', 116, 88),
  completed('ER-2026-00413', 'PT-004195', 'Wrist pain', 'normal', 112, 70),
  completed('ER-2026-00414', 'PT-004101', 'Knee injury', 'urgent', 105, 66),
  completed('ER-2026-00415', 'PT-004194', 'Elbow pain', 'normal', 100, 58),
  completed('ER-2026-00416', 'PT-004187', 'Forearm pain', 'urgent', 94, 40),
  completed('ER-2026-00417', 'PT-004193', 'Back pain after lifting', 'normal', 90, 30),
  {
    id: 'ER-2026-00418',
    patientId: 'PT-004182',
    complaint: 'Left wrist pain after a fall',
    priority: 'critical',
    status: 'waiting',
    arrivedAt: secondsAgo(552),
    exam: 'Wrist X-ray',
    views: 'AP + Lateral · Left',
    assignedDoctorId: 'st-karim',
  },
  {
    id: 'ER-2026-00419',
    patientId: 'PT-004183',
    complaint: 'Chest pain after a car accident',
    priority: 'critical',
    status: 'being-reviewed',
    arrivedAt: secondsAgo(480),
    reviewStartedAt: secondsAgo(380),
    exam: 'Chest X-ray',
    views: 'PA',
    assignedDoctorId: 'st-karim',
  },
  {
    id: 'ER-2026-00420',
    patientId: 'PT-004186',
    complaint: 'Wrist pain',
    priority: 'normal',
    status: 'ai-completed',
    arrivedAt: minutesAgo(70),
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
    exam: 'Ankle X-ray',
    views: '2 views',
    assignedDoctorId: 'st-karim',
  },
  {
    id: 'ER-2026-00422',
    patientId: 'PT-004184',
    complaint: 'Chest pain',
    priority: 'urgent',
    status: 'ai-processing',
    arrivedAt: minutesAgo(45),
    exam: 'Chest X-ray',
    views: 'PA',
    assignedDoctorId: 'st-karim',
  },
  {
    id: 'ER-2026-00423',
    patientId: 'PT-004185',
    complaint: 'Forearm injury',
    priority: 'urgent',
    status: 'ai-failed',
    arrivedAt: minutesAgo(65),
    exam: 'Forearm X-ray',
    views: 'AP + Lateral',
    assignedDoctorId: 'st-karim',
  },
  {
    id: 'ER-2026-00425',
    patientId: 'PT-004189',
    complaint: 'Hand pain',
    priority: 'normal',
    status: 'waiting',
    arrivedAt: secondsAgo(765),
    exam: 'Hand X-ray',
    views: 'PA',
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
    views: 'AP',
  },
  {
    id: 'ER-2026-00430',
    patientId: 'PT-004193',
    complaint: 'Shoulder pain',
    priority: null,
    status: 'imaging-pending',
    arrivedAt: minutesAgo(4),
  },
  {
    id: 'ER-2026-00432',
    patientId: 'PT-004191',
    complaint: 'Ankle pain',
    priority: null,
    status: 'imaging-pending',
    arrivedAt: minutesAgo(2),
  },
]

export { seedNotifications } from './seedNotifications'
