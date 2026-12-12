import type { EmergencyContact } from '@/types/models'
import type { Gender } from '@/types/domain'
import { seedId } from '../ids'
import type { PatientRow } from '../rows'
import { minutesAgo } from './time'

/**
 * Patients for the mock DB. Names, patient codes, dates of birth, national ID and emergency contact
 * come from Receptionist › Patient list / Patient details / Edit Patient (2447:16228, 2524:22735,
 * 2533:26411, 2533:26662). Values Figma does not show are filled in and marked "assumed". Figma
 * masks phone numbers; the contract needs 11 digits, so they are made up.
 */

const daysAgo = (d: number) => minutesAgo(d * 24 * 60)

/** A fixed birthday (month 0-11, day) for someone who is `age` today. */
function birthdayYearsAgo(age: number, month: number, day: number): string {
  const now = new Date()
  const hadBirthday = now.getMonth() > month || (now.getMonth() === month && now.getDate() >= day)
  const year = now.getFullYear() - age - (hadBirthday ? 0 : 1)
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** Date of birth `age` years ago (assumed day: 3 months before today), where Figma shows only the age. */
function bornYearsAgo(age: number): string {
  const d = new Date()
  d.setFullYear(d.getFullYear() - age, d.getMonth() - 3)
  return d.toISOString().slice(0, 10)
}

/** Egyptian national ID shape: century digit + YYMMDD + governorate + serial + check digit (assumed). */
function nationalIdFor(dateOfBirth: string, serial: number): string {
  const [y, m, d] = dateOfBirth.split('-')
  const century = Number(y) >= 2000 ? '3' : '2'
  return `${century}${y!.slice(2)}${m}${d}01${String(1000 + serial).slice(-4)}${serial % 10}`
}

const phoneFor = (serial: number) => `010${String(10_000_000 + serial * 7_919).slice(-8)}`

type Seed = {
  code: number
  fullName: string
  dateOfBirth: string
  gender: Gender
  createdAt: string
  /** `null` = missing from the record. Default: generated. */
  nationalId?: string | null
  phone?: null
  contact?: string
  allergies?: string
  medicalConditions?: string
  /** The optional part of the record; most patients have none of it yet. */
  history?: Pick<
    PatientRow,
    | 'bloodType'
    | 'currentMedications'
    | 'pregnancyStatus'
    | 'address'
    | 'pastSurgeries'
    | 'familyHistory'
    | 'smoking'
  >
}

let serial = 0
function patient(s: Seed): PatientRow {
  serial += 1
  const emergencyContact: EmergencyContact | undefined = s.contact
    ? { name: s.contact, phone: phoneFor(serial + 500) }
    : undefined
  return {
    id: seedId('patient', s.code),
    patientCode: `PT-${String(s.code).padStart(6, '0')}`,
    fullName: s.fullName,
    dateOfBirth: s.dateOfBirth,
    gender: s.gender,
    createdAt: s.createdAt,
    nationalId:
      s.nationalId === null ? undefined : (s.nationalId ?? nationalIdFor(s.dateOfBirth, serial)),
    phone: s.phone === null ? undefined : phoneFor(serial),
    emergencyContact,
    allergies: s.allergies,
    medicalConditions: s.medicalConditions,
    ...s.history,
  }
}

/**
 * Today's registrations: the 4 newest are Mona Adel, Laila Ali, Adel Ahmed, Omar Khaled
 * (Receptionist dashboard 2295:20700); 15 registered today.
 */
const today: Seed[] = [
  {
    code: 4182,
    fullName: 'Mona Said',
    // Radiology › Patient Verification shows "21 Aug 1991" (35 years); kept relative to today.
    dateOfBirth: birthdayYearsAgo(35, 7, 21),
    gender: 'female',
    contact: 'Said Mahmoud', // assumed
    // Doctor › Patient information and Medical history (4041:18510, 4041:18697).
    allergies: 'Penicillin — skin rash (2019)',
    medicalConditions: 'Hypothyroidism (since 2018)',
    history: {
      bloodType: 'A+',
      currentMedications: 'Levothyroxine 50 mcg daily',
      pregnancyStatus: 'not_pregnant',
      address: 'Nasr City, Cairo',
      pastSurgeries: 'Appendectomy (2012)',
      familyHistory: 'Diabetes (father)',
      smoking: 'non_smoker',
    },
    createdAt: minutesAgo(70),
  },
  {
    code: 4183,
    fullName: 'Nour Hassan',
    dateOfBirth: bornYearsAgo(29),
    gender: 'female',
    contact: 'Hassan Ali',
    createdAt: minutesAgo(75),
  },
  {
    code: 4184,
    fullName: 'Youssef Ali',
    dateOfBirth: bornYearsAgo(41),
    gender: 'male',
    contact: 'Amira Ali',
    createdAt: minutesAgo(60),
  },
  {
    code: 4185,
    fullName: 'Karim Fouad',
    dateOfBirth: bornYearsAgo(52),
    gender: 'male',
    contact: 'Hoda Fouad',
    allergies: 'Penicillin',
    medicalConditions: 'Type 2 diabetes',
    createdAt: minutesAgo(78),
  },
  {
    code: 4186,
    fullName: 'Hana Said',
    dateOfBirth: bornYearsAgo(23),
    gender: 'female',
    contact: 'Said Omar',
    createdAt: minutesAgo(80),
  },
  // 2533:26411 — child without national ID or emergency contact: "Record incomplete".
  {
    code: 4171,
    fullName: 'Salma Ibrahim',
    dateOfBirth: '2018-06-03',
    gender: 'female',
    nationalId: null,
    createdAt: minutesAgo(125),
  },
  {
    code: 4188,
    fullName: 'Omar Khaled',
    dateOfBirth: bornYearsAgo(31),
    gender: 'male',
    contact: 'Khaled Omar',
    createdAt: minutesAgo(50),
  },
  {
    code: 4189,
    fullName: 'Adel Ahmed',
    dateOfBirth: bornYearsAgo(27),
    gender: 'male',
    contact: 'Ahmed Adel',
    createdAt: minutesAgo(36),
  },
  {
    code: 4190,
    fullName: 'Laila Ali',
    dateOfBirth: bornYearsAgo(27),
    gender: 'female',
    phone: null,
    contact: 'Ali Hassan',
    createdAt: minutesAgo(17),
  },
  // 2524:22735 — the Patient details example.
  {
    code: 4191,
    fullName: 'Mona Adel',
    dateOfBirth: '1997-08-21',
    gender: 'female',
    nationalId: '29708211234567',
    contact: 'Hany Adel',
    createdAt: minutesAgo(2),
  },
  {
    code: 4192,
    fullName: 'Laila Mostafa',
    dateOfBirth: bornYearsAgo(41),
    gender: 'female',
    phone: null,
    contact: 'Mostafa Kamel',
    createdAt: minutesAgo(110),
  },
  {
    code: 4193,
    fullName: 'Ahmed Samir',
    dateOfBirth: bornYearsAgo(50),
    gender: 'male',
    contact: 'Samir Ahmed',
    createdAt: minutesAgo(95),
  },
  {
    code: 4194,
    fullName: 'Youssef Adel',
    dateOfBirth: bornYearsAgo(27),
    gender: 'male',
    contact: 'Adel Youssef',
    createdAt: minutesAgo(130),
  },
  // Assumed (not in Figma): bring "Registered today" to 15.
  {
    code: 4195,
    fullName: 'Rana Tarek',
    dateOfBirth: bornYearsAgo(33),
    gender: 'female',
    contact: 'Tarek Fathy',
    createdAt: minutesAgo(140),
  },
  {
    code: 4196,
    fullName: 'Hassan Mahmoud',
    dateOfBirth: bornYearsAgo(61),
    gender: 'male',
    contact: 'Mahmoud Hassan',
    medicalConditions: 'Hypertension',
    createdAt: minutesAgo(150),
  },
]

/** Assumed returning patients registered on earlier days — brings "Total patients" to Figma's 48. */
const earlier: [name: string, gender: Gender, age: number, registeredDaysAgo: number][] = [
  ['Dina Fawzy', 'female', 44, 3],
  ['Khaled Samy', 'male', 58, 5],
  ['Rania Adel', 'female', 25, 9],
  ['Mahmoud Zaki', 'male', 39, 12],
  ['Amira Nabil', 'female', 31, 14],
  ['Tamer Hosny', 'male', 46, 16],
  ['Yasmin Farouk', 'female', 22, 19],
  ['Sherif Lotfy', 'male', 63, 21],
  ['Heba Mansour', 'female', 37, 24],
  ['Mostafa Gamal', 'male', 29, 27],
  ['Nadia Shawky', 'female', 55, 30],
  ['Ibrahim Saad', 'male', 48, 33],
  ['Mariam Wael', 'female', 19, 36],
  ['Hossam Reda', 'male', 34, 40],
  ['Eman Kamal', 'female', 42, 44],
  ['Walid Fathi', 'male', 51, 47],
  ['Noha Sayed', 'female', 28, 52],
  ['Ashraf Helmy', 'male', 67, 55],
  ['Reem Ashour', 'female', 33, 60],
  ['Sameh Naguib', 'male', 40, 64],
  ['Ola Magdy', 'female', 26, 70],
  ['Tarek Abdallah', 'male', 57, 75],
  ['Ghada Fekry', 'female', 49, 81],
  ['Ayman Salem', 'male', 36, 88],
  ['Shaimaa Lotfi', 'female', 30, 95],
  ['Bassem Youssef', 'male', 44, 103],
  ['Hala Mounir', 'female', 61, 110],
  ['Ramy Essam', 'male', 24, 118],
  ['Sahar Ragab', 'female', 53, 126],
  ['Fady Wagdy', 'male', 38, 134],
  ['Marwa Hamdy', 'female', 35, 142],
  ['Kareem Nasser', 'male', 47, 150],
  ['Doaa Mahmoud', 'female', 41, 158],
]

export const seedPatients: PatientRow[] = [
  ...today,
  ...earlier.map(([fullName, gender, age, days], i): Seed => ({
    code: 4101 + i,
    fullName,
    gender,
    dateOfBirth: bornYearsAgo(age),
    contact: `${gender === 'female' ? 'Ahmed' : 'Sara'} ${fullName.split(' ')[1]}`,
    createdAt: daysAgo(days),
  })),
].map(patient)
