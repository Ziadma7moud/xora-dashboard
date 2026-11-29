import { missingDetails } from '@/lib/patientRecord'
import type { EmergencyContact, Patient } from '@/types/models'

/**
 * Patients for the mock DB. Names, IDs, dates of birth, national ID and emergency contact come from
 * Receptionist › Patient list / Patient details / Edit Patient (2447:16228, 2524:22735, 2533:26411,
 * 2533:26662). Values Figma does not show are filled in and marked "assumed".
 */

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString()
const daysAgo = (d: number) => minutesAgo(d * 24 * 60)

/** Figma masks phone numbers. */
const phone = '01X XXXX XXXX'

/** Date of birth `age` years ago (assumed day: 3 months before today), for seeds where Figma shows only the age. */
/** A fixed birthday (month 0-11, day) for someone who is `age` today. */
function birthdayYearsAgo(age: number, month: number, day: number): string {
  const now = new Date()
  const hadBirthday = now.getMonth() > month || (now.getMonth() === month && now.getDate() >= day)
  const year = now.getFullYear() - age - (hadBirthday ? 0 : 1)
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function bornYearsAgo(age: number): string {
  const d = new Date()
  d.setFullYear(d.getFullYear() - age, d.getMonth() - 3)
  return d.toISOString().slice(0, 10)
}

/** Egyptian national ID shape: century digit + YYMMDD + governorate + serial + check digit (assumed values). */
function nationalIdFor(dateOfBirth: string, serial: number): string {
  const [y, m, d] = dateOfBirth.split('-')
  const century = Number(y) >= 2000 ? '3' : '2'
  return `${century}${y!.slice(2)}${m}${d}01${String(1000 + serial).slice(-4)}${serial % 10}`
}

type PatientSeed = Omit<Patient, 'missing' | 'registeredBy' | 'nationalId'> & {
  /** `null` = no national ID (child). Default: generated from the date of birth. */
  nationalId?: string | null
}

let serial = 0
const patient = ({ nationalId, ...p }: PatientSeed): Patient => {
  serial += 1
  return {
    ...p,
    nationalId:
      nationalId === null ? undefined : (nationalId ?? nationalIdFor(p.dateOfBirth, serial)),
    registeredBy: 'st-mona',
    missing: missingDetails(p),
  }
}

const contact = (name: string): EmergencyContact => ({ name, phone })

/**
 * Today's registrations: times are relative to "now" so the Receptionist dashboard (2295:20700) reads
 * like Figma — the 4 newest are Mona Adel, Laila Ali, Adel Ahmed, Omar Khaled; 15 registered today.
 */
const today: Patient[] = [
  patient({
    id: 'PT-004182',
    name: 'Mona Said',
    // Radiology › Patient Verification shows "21 Aug 1991" (35 years); kept relative to today.
    dateOfBirth: birthdayYearsAgo(35, 7, 21),
    sex: 'Female',
    phone,
    emergencyContact: contact('Said Mahmoud'), // assumed
    registeredAt: minutesAgo(70),
  }),
  patient({
    id: 'PT-004183',
    name: 'Nour Hassan',
    dateOfBirth: bornYearsAgo(29),
    sex: 'Female',
    phone,
    emergencyContact: contact('Hassan Ali'),
    registeredAt: minutesAgo(75),
  }),
  patient({
    id: 'PT-004184',
    name: 'Youssef Ali',
    dateOfBirth: bornYearsAgo(41),
    sex: 'Male',
    phone,
    emergencyContact: contact('Amira Ali'),
    registeredAt: minutesAgo(60),
  }),
  patient({
    id: 'PT-004185',
    name: 'Karim Fouad',
    dateOfBirth: bornYearsAgo(52),
    sex: 'Male',
    phone,
    emergencyContact: contact('Hoda Fouad'),
    allergies: 'Penicillin',
    conditions: 'Type 2 diabetes',
    registeredAt: minutesAgo(78),
  }),
  patient({
    id: 'PT-004186',
    name: 'Hana Said',
    dateOfBirth: bornYearsAgo(23),
    sex: 'Female',
    phone,
    emergencyContact: contact('Said Omar'),
    registeredAt: minutesAgo(80),
  }),
  // 2533:26411 — child without national ID or emergency contact: "Record incomplete".
  patient({
    id: 'PT-004171',
    name: 'Salma Ibrahim',
    dateOfBirth: '2018-06-03',
    sex: 'Female',
    phone,
    nationalId: null,
    registeredAt: minutesAgo(125),
  }),
  patient({
    id: 'PT-004188',
    name: 'Omar Khaled',
    dateOfBirth: bornYearsAgo(31),
    sex: 'Male',
    phone,
    emergencyContact: contact('Khaled Omar'),
    registeredAt: minutesAgo(50),
  }),
  patient({
    id: 'PT-004189',
    name: 'Adel Ahmed',
    dateOfBirth: bornYearsAgo(27),
    sex: 'Male',
    phone,
    emergencyContact: contact('Ahmed Adel'),
    registeredAt: minutesAgo(36),
  }),
  patient({
    id: 'PT-004190',
    name: 'Laila Ali',
    dateOfBirth: bornYearsAgo(27),
    sex: 'Female',
    phone: '',
    emergencyContact: contact('Ali Hassan'),
    registeredAt: minutesAgo(17),
  }),
  // 2524:22735 — the Patient details example.
  patient({
    id: 'PT-004191',
    name: 'Mona Adel',
    dateOfBirth: '1997-08-21',
    sex: 'Female',
    phone,
    nationalId: '29708211234567',
    emergencyContact: contact('Hany Adel'),
    registeredAt: minutesAgo(2),
  }),
  patient({
    id: 'PT-004192',
    name: 'Laila Mostafa',
    dateOfBirth: bornYearsAgo(41),
    sex: 'Female',
    phone: '',
    emergencyContact: contact('Mostafa Kamel'),
    registeredAt: minutesAgo(110),
  }),
  patient({
    id: 'PT-004193',
    name: 'Ahmed Samir',
    dateOfBirth: bornYearsAgo(50),
    sex: 'Male',
    phone,
    emergencyContact: contact('Samir Ahmed'),
    registeredAt: minutesAgo(95),
  }),
  patient({
    id: 'PT-004194',
    name: 'Youssef Adel',
    dateOfBirth: bornYearsAgo(27),
    sex: 'Male',
    phone,
    emergencyContact: contact('Adel Youssef'),
    registeredAt: minutesAgo(130),
  }),
  // Assumed (not in Figma): bring "Registered today" to 15.
  patient({
    id: 'PT-004195',
    name: 'Rana Tarek',
    dateOfBirth: bornYearsAgo(33),
    sex: 'Female',
    phone,
    emergencyContact: contact('Tarek Fathy'),
    registeredAt: minutesAgo(140),
  }),
  patient({
    id: 'PT-004196',
    name: 'Hassan Mahmoud',
    dateOfBirth: bornYearsAgo(61),
    sex: 'Male',
    phone,
    emergencyContact: contact('Mahmoud Hassan'),
    conditions: 'Hypertension',
    registeredAt: minutesAgo(150),
  }),
]

/** Assumed returning patients registered on earlier days — brings "Total patients" to Figma's 48. */
const earlier: [name: string, sex: Patient['sex'], age: number, registeredDaysAgo: number][] = [
  ['Dina Fawzy', 'Female', 44, 3],
  ['Khaled Samy', 'Male', 58, 5],
  ['Rania Adel', 'Female', 25, 9],
  ['Mahmoud Zaki', 'Male', 39, 12],
  ['Amira Nabil', 'Female', 31, 14],
  ['Tamer Hosny', 'Male', 46, 16],
  ['Yasmin Farouk', 'Female', 22, 19],
  ['Sherif Lotfy', 'Male', 63, 21],
  ['Heba Mansour', 'Female', 37, 24],
  ['Mostafa Gamal', 'Male', 29, 27],
  ['Nadia Shawky', 'Female', 55, 30],
  ['Ibrahim Saad', 'Male', 48, 33],
  ['Mariam Wael', 'Female', 19, 36],
  ['Hossam Reda', 'Male', 34, 40],
  ['Eman Kamal', 'Female', 42, 44],
  ['Walid Fathi', 'Male', 51, 47],
  ['Noha Sayed', 'Female', 28, 52],
  ['Ashraf Helmy', 'Male', 67, 55],
  ['Reem Ashour', 'Female', 33, 60],
  ['Sameh Naguib', 'Male', 40, 64],
  ['Ola Magdy', 'Female', 26, 70],
  ['Tarek Abdallah', 'Male', 57, 75],
  ['Ghada Fekry', 'Female', 49, 81],
  ['Ayman Salem', 'Male', 36, 88],
  ['Shaimaa Lotfi', 'Female', 30, 95],
  ['Bassem Youssef', 'Male', 44, 103],
  ['Hala Mounir', 'Female', 61, 110],
  ['Ramy Essam', 'Male', 24, 118],
  ['Sahar Ragab', 'Female', 53, 126],
  ['Fady Wagdy', 'Male', 38, 134],
  ['Marwa Hamdy', 'Female', 35, 142],
  ['Kareem Nasser', 'Male', 47, 150],
  ['Doaa Mahmoud', 'Female', 41, 158],
]

export const seedPatients: Patient[] = [
  ...today,
  ...earlier.map(([name, sex, age, days], i) =>
    patient({
      id: `PT-${String(4101 + i).padStart(6, '0')}`,
      name,
      dateOfBirth: bornYearsAgo(age),
      sex,
      phone,
      emergencyContact: contact(`${sex === 'Female' ? 'Ahmed' : 'Sara'} ${name.split(' ')[1]}`),
      registeredAt: daysAgo(days),
    }),
  ),
]
