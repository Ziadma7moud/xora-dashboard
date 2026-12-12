/** Mock ids in the shape of MongoDB ObjectIds (24 hex characters). */

const KINDS = {
  department: 1,
  user: 2,
  patient: 3,
  visit: 4,
  imaging: 5,
  image: 6,
  analysis: 7,
  notification: 8,
  diagnosis: 9,
  activity: 10,
} as const

/** Stable id for seed data, e.g. `seedId('patient', 4182)`. */
export const seedId = (kind: keyof typeof KINDS, n: number) =>
  `6660a2c1${String(KINDS[kind]).padStart(4, '0')}${n.toString(16).padStart(12, '0')}`

/** Id for records created while the app runs. */
export const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('')
