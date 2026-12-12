import type { Role, UserStatus } from '@/types/domain'
import type { Department, User } from '@/types/models'
import { seedId } from '../ids'
import type { AccountRow } from '../rows'
import { minutesAgo, todayAt } from './time'

const department = (n: number, name: string): Department => ({
  id: seedId('department', n),
  name,
})

/** Department names as drawn in Admin › User Management (4046:23879 and its filtered frames). */
export const departments = {
  reception: department(1, 'Reception'),
  emergency: department(2, 'Emergency'),
  radiology: department(3, 'Radiology'),
  it: department(4, 'IT & Operations'),
}

export const STAFF_IDS = {
  karim: seedId('user', 315),
  mona: seedId('user', 1042),
  omar: seedId('user', 2087),
  sara: seedId('user', 21),
  salma: seedId('user', 322),
}

const MORNING = 'Morning · 08:00–16:00'
const EVENING = 'Evening · 16:00–00:00'
const NIGHT = 'Night · 00:00–08:00'
const SHIFTS = [MORNING, EVENING, NIGHT]

const handleOf = (name: string) =>
  name
    .replace(/^Dr\.\s+/, '')
    .toLowerCase()
    .replace(/\s+/g, '.')

type Options = {
  id?: string
  status?: UserStatus
  /** ISO time, or `null` for an account that never signed in. */
  lastActiveAt?: string | null
  shift?: string
  joined?: string
  staffId?: string
  phone?: string
}

let counter = 0
const member = (name: string, role: Role, dept: Department, options: Options = {}): User => {
  counter += 1
  const status = options.status ?? 'active'
  const lastActiveAt =
    options.lastActiveAt === undefined
      ? minutesAgo(60 * 24 * 2 + counter * 37)
      : options.lastActiveAt
  return {
    id: options.id ?? seedId('user', 5000 + counter),
    staffId: options.staffId ?? `STF-${String(3000 + counter).padStart(4, '0')}`,
    shift: options.shift ?? SHIFTS[counter % 3]!,
    passwordChangedAt: '2026-09-01T09:00:00.000Z',
    name,
    email: `${handleOf(name)}@xora-hospital.eg`,
    phone:
      options.phone ??
      `01${String(10 + (counter % 3))}${String(1000000 + counter * 7919).slice(-7)}`,
    role,
    department: dept,
    status,
    ...(lastActiveAt ? { lastActiveAt } : {}),
    createdAt: `${options.joined ?? '2024-03-12'}T09:00:00.000Z`,
  }
}

/** Yesterday afternoon, so it reads "Yesterday" whatever the time of day is now. */
const yesterday = () => {
  const d = new Date(todayAt(15, 20))
  d.setDate(d.getDate() - 1)
  return d.toISOString()
}

/**
 * 48 staff: 24 doctors, 12 receptionists, 8 radiology technicians and 4 admins, as on the Admin
 * dashboard "Staff by role" (4045:23181). Names and values of the first rows come from Figma
 * (User Management 4046:23879, My Profile 4053:31413).
 */
export const seedUsers: User[] = [
  member('Dr. Karim Adel', 'doctor', departments.emergency, {
    id: STAFF_IDS.karim,
    staffId: 'STF-0315',
    phone: '01234567890',
    shift: MORNING,
    joined: '2021-01-10',
    lastActiveAt: todayAt(8, 14),
  }),
  member('Mona Fathy', 'receptionist', departments.reception, {
    id: STAFF_IDS.mona,
    staffId: 'STF-1042',
    phone: '01012345678',
    shift: MORNING,
    joined: '2023-02-14',
    lastActiveAt: todayAt(9, 48),
  }),
  member('Omar Nabil', 'radiographer', departments.radiology, {
    id: STAFF_IDS.omar,
    staffId: 'STF-2087',
    phone: '01123456789',
    shift: MORNING,
    joined: '2022-09-03',
    lastActiveAt: todayAt(10, 42),
  }),
  member('Sara Mahmoud', 'admin', departments.it, {
    id: STAFF_IDS.sara,
    staffId: 'STF-0021',
    phone: '01098765432',
    shift: MORNING,
    joined: '2020-06-01',
    lastActiveAt: minutesAgo(0),
  }),
  member('Dr. Salma Nour', 'doctor', departments.emergency, {
    id: STAFF_IDS.salma,
    staffId: 'STF-0322',
    phone: '01245678901',
    shift: EVENING,
    joined: '2022-04-17',
    lastActiveAt: todayAt(9, 30),
  }),
  member('Ahmed Samy', 'radiographer', departments.radiology, { lastActiveAt: yesterday() }),
  member('Dr. Youssef Kamal', 'doctor', departments.emergency, {
    status: 'inactive',
    lastActiveAt: '2026-10-02T09:00:00.000Z',
  }),
  member('Hoda Ali', 'receptionist', departments.reception, {
    status: 'invited',
    lastActiveAt: null,
    joined: '2026-12-08',
  }),
  member('Salma Ibrahim', 'receptionist', departments.reception, {
    status: 'invited',
    lastActiveAt: null,
    joined: '2026-12-09',
  }),
  member('Marwan Essam', 'radiographer', departments.radiology, {
    status: 'invited',
    lastActiveAt: null,
    joined: '2026-12-10',
  }),
  ...[
    'Dr. Hany Mostafa',
    'Dr. Laila Samir',
    'Dr. Tarek Fouad',
    'Dr. Nadia Rashed',
    'Dr. Amr Gaber',
    'Dr. Dina Helmy',
    'Dr. Mahmoud Zaki',
    'Dr. Rania Salem',
    'Dr. Walid Hassan',
    'Dr. Yasmin Farouk',
    'Dr. Khaled Ibrahim',
    'Dr. Heba Ragab',
    'Dr. Sherif Anwar',
    'Dr. Mariam Tawfik',
    'Dr. Hossam Eldin',
    'Dr. Noha Sabry',
    'Dr. Ayman Lotfy',
    'Dr. Reem Shawky',
    'Dr. Bassem Wagdy',
    'Dr. Eman Gamal',
    'Dr. Osama Rizk',
  ].map((name) => member(name, 'doctor', departments.emergency)),
  ...[
    'Aya Mohsen',
    'Nourhan Adel',
    'Rana Sherif',
    'Menna Tarek',
    'Farida Hassan',
    'Jana Wael',
    'Yara Medhat',
    'Dalia Sobhy',
    'Habiba Nasr',
  ].map((name) => member(name, 'receptionist', departments.reception)),
  ...['Mostafa Reda', 'Ibrahim Salah', 'Adham Sameh', 'Lina Fathy', 'Shaimaa Yassin'].map((name) =>
    member(name, 'radiographer', departments.radiology),
  ),
  ...['Waleed Maher', 'Nagwa Sedky', 'Ehab Lasheen'].map((name) =>
    member(name, 'admin', departments.it),
  ),
]

/** Login accounts from CLAUDE.md (password for all: Xora@2026). */
export const seedAccounts: AccountRow[] = [
  { email: 'reception@xora.com', password: 'Xora@2026', userId: STAFF_IDS.mona },
  { email: 'radiology@xora.com', password: 'Xora@2026', userId: STAFF_IDS.omar },
  { email: 'doctor@xora.com', password: 'Xora@2026', userId: STAFF_IDS.karim },
  { email: 'admin@xora.com', password: 'Xora@2026', userId: STAFF_IDS.sara },
]
