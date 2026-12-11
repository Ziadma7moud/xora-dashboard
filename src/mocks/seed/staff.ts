import type { Role } from '@/types/domain'
import type { Department, User } from '@/types/models'
import { seedId } from '../ids'
import type { AccountRow } from '../rows'
import { todayAt } from './time'

const department = (n: number, name: string): Department => ({
  id: seedId('department', n),
  name,
})

export const departments = {
  reception: department(1, 'Emergency · Reception'),
  emergency: department(2, 'Emergency Medicine'),
  radiology: department(3, 'Radiology · Emergency'),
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

const member = (
  id: string,
  name: string,
  handle: string,
  phone: string,
  role: Role,
  dept: Department,
  joined: string,
  staffId: string,
  shift = MORNING,
): User => ({
  id,
  staffId,
  shift,
  passwordChangedAt: '2026-09-01T09:00:00.000Z',
  name,
  email: `${handle}@xora-hospital.eg`,
  phone,
  role,
  department: dept,
  status: 'active',
  lastActiveAt: todayAt(7, 52),
  createdAt: `${joined}T09:00:00.000Z`,
})

/** Names and My Profile values from Figma (4026:7619, 4036:17536, 4044:22301, 4053:31413). */
export const seedUsers: User[] = [
  member(
    STAFF_IDS.karim,
    'Dr. Karim Adel',
    'karim.adel',
    '01234567890',
    'doctor',
    departments.emergency,
    '2021-01-10',
    'STF-0315',
  ),
  member(
    STAFF_IDS.mona,
    'Mona Fathy',
    'mona.fathy',
    '01012345678',
    'receptionist',
    departments.reception,
    '2023-02-14',
    'STF-1042',
  ),
  member(
    STAFF_IDS.omar,
    'Omar Nabil',
    'omar.nabil',
    '01123456789',
    'radiographer',
    departments.radiology,
    '2022-09-03',
    'STF-2087',
  ),
  member(
    STAFF_IDS.sara,
    'Sara Mahmoud',
    'sara.mahmoud',
    '01098765432',
    'admin',
    departments.it,
    '2020-06-01',
    'STF-0021',
  ),
  // Not a login account — profile values assumed.
  member(
    STAFF_IDS.salma,
    'Dr. Salma Nour',
    'salma.nour',
    '01245678901',
    'doctor',
    departments.emergency,
    '2022-04-17',
    'STF-0322',
    EVENING,
  ),
]

/** Login accounts from CLAUDE.md (password for all: Xora@2026). */
export const seedAccounts: AccountRow[] = [
  { email: 'reception@xora.com', password: 'Xora@2026', userId: STAFF_IDS.mona },
  { email: 'radiology@xora.com', password: 'Xora@2026', userId: STAFF_IDS.omar },
  { email: 'doctor@xora.com', password: 'Xora@2026', userId: STAFF_IDS.karim },
  { email: 'admin@xora.com', password: 'Xora@2026', userId: STAFF_IDS.sara },
]
