import { buildCase, type CaseSpec, type Exam } from './visitBuilder'
import { seedId } from '../ids'
import type { DiagnosisRow } from '../rows'
import { minutesAgo, secondsAgo } from './time'

/**
 * ER cases. Names, visit codes, exams and the queue timers come from Figma: "Overdue +04:12",
 * "Seen after 01:40", "09:30 waiting", "12:45 waiting". The 9 completed visits are assumed.
 * Open cases follow the contract flow: registered → waiting_xray → ai_processing →
 * waiting_doctor → called → in_review → completed.
 */

const SUSPICION = { critical: 82, urgent: 55, normal: 22 }

/** A visit the doctor already closed today; no priority = no X-ray was needed. */
function closed(
  n: number,
  patient: number,
  reason: string,
  priority: keyof typeof SUSPICION | null,
  arrived: number,
  done: number,
): CaseSpec {
  return {
    n,
    patient,
    reason,
    status: 'completed',
    arrived: minutesAgo(arrived),
    ai: priority ? { at: minutesAgo(arrived - 8), suspicion: SUSPICION[priority] } : undefined,
    assigned: minutesAgo(arrived - 10),
    review: minutesAgo(arrived - 11),
    completed: minutesAgo(done),
  }
}

/** A visit closed on an earlier day (local date-time `YYYY-MM-DDTHH:mm`), seen for about 40 min. */
function past(
  n: number,
  patient: number,
  reason: string,
  priority: keyof typeof SUSPICION,
  arrived: string,
): CaseSpec {
  const after = (m: number) => new Date(new Date(arrived).getTime() + m * 60_000).toISOString()
  return {
    n,
    patient,
    reason,
    status: 'completed',
    arrived: after(0),
    ai: { at: after(10), suspicion: SUSPICION[priority] },
    assigned: after(12),
    review: after(13),
    completed: after(40),
  }
}

const wrist: Exam = {
  exam: 'Wrist X-ray',
  bodyPart: 'Distal radius / wrist',
  side: 'left',
  views: ['AP', 'Lateral'],
  clinicalNote:
    'Fall on outstretched hand about 1 hour ago. Swelling and pain over the left wrist. Rule out distal radius fracture.',
  positioningNote:
    'Patient is in a wheelchair. Assist with positioning; avoid forcing wrist extension.',
}

const exam = (name: string, bodyPart: string, side: Exam['side'], views: Exam['views']): Exam => ({
  exam: name,
  bodyPart,
  side,
  views,
})

const specs: CaseSpec[] = [
  closed(410, 4103, 'Finger injury', 'normal', 124, 98),
  closed(411, 4196, 'Hip pain after a fall', 'critical', 120, 100),
  closed(412, 4102, 'Shoulder pain', 'urgent', 116, 88),
  closed(413, 4195, 'Wrist pain', 'normal', 112, 70),
  closed(414, 4101, 'Knee injury', 'urgent', 105, 66),
  closed(415, 4194, 'Elbow pain', 'normal', 100, 58),
  closed(416, 4171, 'Forearm pain', 'urgent', 94, 40),
  closed(417, 4193, 'Back pain after lifting', null, 90, 30),
  // Mona Said's earlier visits (Patient details / already in the active queue, 2533:26662).
  past(112, 4182, 'Severe pain and swelling in the right arm', 'urgent', '2026-03-12T11:20'),
  past(301, 4182, 'Right ankle injury after a fall', 'normal', '2026-10-02T16:05'),
  {
    n: 418,
    patient: 4182,
    reason: 'Left wrist pain after a fall',
    status: 'waiting_doctor',
    arrived: secondsAgo(852),
    xray: {
      ...wrist,
      requested: secondsAgo(800),
      verified: secondsAgo(770),
      uploaded: secondsAgo(700),
      // The suspected area drawn in Figma 4042:18869, on the AP view.
      boxes: [{ imageId: seedId('image', 4180), x: 0.45, y: 0.39, w: 0.375, h: 0.31, score: 0.78 }],
    },
    // Critical is due 5 minutes after the result: 552 s ago = "Overdue +04:12".
    ai: { at: secondsAgo(552), suspicion: 78 },
  },
  {
    n: 419,
    patient: 4183,
    reason: 'Chest pain after a car accident',
    status: 'in_review',
    arrived: secondsAgo(240),
    xray: {
      ...exam('Chest X-ray', 'Chest', 'none', ['PA']),
      requested: secondsAgo(235),
      verified: secondsAgo(225),
      uploaded: secondsAgo(215),
    },
    ai: { at: secondsAgo(200), suspicion: 85 },
    assigned: secondsAgo(160),
    review: secondsAgo(140),
  },
  {
    n: 420,
    patient: 4186,
    reason: 'Wrist pain',
    status: 'completed',
    arrived: minutesAgo(70),
    xray: {
      ...exam('Wrist X-ray', 'Distal radius / wrist', 'right', ['AP', 'Lateral']),
      requested: minutesAgo(40),
      verified: minutesAgo(25),
      uploaded: minutesAgo(20),
    },
    ai: { at: minutesAgo(18), suspicion: 25 },
    assigned: minutesAgo(15),
    review: minutesAgo(14),
    completed: minutesAgo(5),
  },
  {
    n: 421,
    patient: 4188,
    reason: 'Ankle injury',
    status: 'called',
    arrived: secondsAgo(570),
    xray: {
      ...exam('Ankle X-ray', 'Ankle', 'right', ['AP', 'Lateral']),
      requested: secondsAgo(540),
      verified: secondsAgo(500),
      uploaded: secondsAgo(470),
    },
    ai: { at: secondsAgo(450), suspicion: 55 },
    assigned: secondsAgo(60),
  },
  {
    n: 422,
    patient: 4184,
    reason: 'Chest pain',
    status: 'ai_processing',
    arrived: minutesAgo(45),
    xray: {
      ...exam('Chest X-ray', 'Chest', 'none', ['PA']),
      requested: minutesAgo(20),
      verified: minutesAgo(5),
      uploaded: minutesAgo(2),
    },
  },
  {
    n: 423,
    patient: 4185,
    reason: 'Forearm injury',
    // The AI failed, so the patient waits for the doctor as urgent, "AI unavailable".
    status: 'waiting_doctor',
    arrived: minutesAgo(65),
    xray: {
      ...exam('Forearm X-ray', 'Forearm', 'left', ['AP', 'Lateral']),
      requested: minutesAgo(50),
      verified: minutesAgo(40),
      uploaded: minutesAgo(35),
      failed: true,
    },
  },
  {
    n: 425,
    patient: 4189,
    reason: 'Hand pain',
    status: 'waiting_doctor',
    arrived: secondsAgo(765),
    xray: {
      ...exam('Hand X-ray', 'Hand', 'right', ['PA']),
      requested: secondsAgo(720),
      verified: secondsAgo(660),
      uploaded: secondsAgo(620),
    },
    ai: { at: secondsAgo(600), suspicion: 20 },
  },
  {
    n: 428,
    patient: 4192,
    reason: 'Knee pain',
    status: 'waiting_xray',
    arrived: minutesAgo(25),
    xray: {
      ...exam('Knee X-ray', 'Knee', 'left', ['AP']),
      requested: minutesAgo(18),
    },
  },
  {
    n: 430,
    patient: 4193,
    reason: 'Shoulder pain',
    status: 'waiting_xray',
    arrived: minutesAgo(14),
    xray: {
      ...exam('Shoulder X-ray', 'Shoulder', 'right', ['AP', 'Lateral']),
      requested: minutesAgo(6),
    },
  },
  // Just registered: waits for the first doctor exam.
  {
    n: 432,
    patient: 4191,
    reason: 'Ankle pain',
    status: 'registered',
    arrived: minutesAgo(2),
  },
]

export const seedCases = specs.map(buildCase)

/** What the doctor wrote on Mona Said's earlier visits (Doctor › Medical history). */
const pastDiagnosis = (n: number, code: string, label: string, at: string): DiagnosisRow => ({
  id: seedId('diagnosis', n),
  visitId: seedId('visit', n),
  doctor: 'Dr. Karim Adel',
  primaryDiagnosis: { code, label },
  clinicalFindings: 'Pain and swelling, no neurovascular deficit.',
  severity: 'mild',
  disposition: 'discharge_follow_up',
  aiComparison: 'agree',
  isDraft: false,
  savedAt: new Date(at).toISOString(),
})

export const seedDiagnoses: DiagnosisRow[] = [
  pastDiagnosis(112, 'S50.1', 'Forearm contusion', '2026-03-12T11:50'),
  pastDiagnosis(301, 'S93.4', 'Ankle sprain', '2026-10-02T16:35'),
]
