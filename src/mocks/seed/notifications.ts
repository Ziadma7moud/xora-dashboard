import type { NotificationType } from '@/types/domain'
import { seedId } from '../ids'
import type { NotificationRow } from '../rows'
import { STAFF_IDS } from './staff'
import { minutesAgo } from './time'

/**
 * Notifications per user, from each role's Figma "Notifications / Default" page (4025:7134,
 * 4036:16716, 4044:21458, 4053:30414). The contract carries type, title, body, link and read —
 * the tag colour and filter chip are derived from the type (`config/notifications.ts`).
 */

type Seed = [type: NotificationType, title: string, body: string, minutes: number, link?: string]

const visit = (n: number) => `/visits/${seedId('visit', n)}`
const caseLink = (n: number) => `/cases/${seedId('visit', n)}`
const imaging = (n: number) => `/imaging-requests/${seedId('imaging', n)}`

/** The first `unread` items of each list are unread. */
const forUser = (userId: string, block: number, unread: number, seeds: Seed[]) =>
  seeds.map(([type, title, body, minutes, link], i): NotificationRow => ({
    id: seedId('notification', block * 100 + i),
    userId,
    type,
    title,
    body,
    link,
    read: i >= unread,
    createdAt: minutesAgo(minutes),
  }))

const receptionist: Seed[] = [
  [
    'visit_overdue',
    'Waiting time exceeded',
    'Mona Said · ER-2026-00418 has passed the allowed waiting time.',
    2,
    '/queue',
  ],
  ['visit_stage_changed', 'Patient called', 'Omar Khaled was called by the doctor.', 6, visit(421)],
  ['system', 'Information missing', 'Salma Ibrahim — emergency contact is missing.', 12],
  [
    'visit_stage_changed',
    'Visit created',
    'Laila Mostafa was added to the doctor queue.',
    60,
    visit(428),
  ],
  [
    'visit_stage_changed',
    'Priority assigned',
    'Adel Ahmed was assigned Normal priority by the system.',
    61,
    visit(425),
  ],
  [
    'visit_stage_changed',
    'Imaging completed',
    'The X-ray for Nour Hassan is ready for the doctor.',
    120,
    visit(419),
  ],
]

const radiographer: Seed[] = [
  [
    'xray_requested',
    'New imaging request',
    'Dr. Karim Adel requested a knee X-ray for Laila Mostafa · ER-2026-00428.',
    2,
    imaging(428),
  ],
  [
    'analysis_failed',
    'AI analysis failed',
    'Analysis for Karim Fouad’s forearm X-ray could not be completed.',
    6,
    imaging(423),
  ],
  [
    'system',
    'Upload interrupted',
    'knee_ap.jpg for Laila Mostafa was not saved. Retry the upload.',
    12,
    imaging(428),
  ],
  [
    'analysis_completed',
    'Analysis completed',
    'AI results for Hana Said were sent to the doctor.',
    60,
    imaging(420),
  ],
  [
    'visit_stage_changed',
    'Request updated',
    'Dr. Salma Nour changed Omar Khaled’s exam to Ankle X-ray · 2 views.',
    61,
    imaging(421),
  ],
  [
    'visit_stage_changed',
    'Request cancelled',
    'The chest X-ray for Ali Nasser was cancelled by the doctor.',
    120,
  ],
]

const doctor: Seed[] = [
  [
    'visit_overdue',
    'Waiting time exceeded',
    'Mona Said · ER-2026-00418 has passed the allowed waiting time.',
    2,
    caseLink(418),
  ],
  [
    'analysis_completed',
    'AI analysis ready',
    'AI results for Omar Khaled’s ankle X-ray are ready for your review.',
    6,
    caseLink(421),
  ],
  [
    'system',
    'Image needs review',
    'Radiology flagged low image quality for Omar Khaled.',
    12,
    caseLink(421),
  ],
  [
    'visit_stage_changed',
    'Case assigned',
    'Laila Mostafa was assigned to you by the system.',
    60,
    caseLink(428),
  ],
  [
    'visit_stage_changed',
    'Priority assigned',
    'Adel Ahmed was assigned Normal priority by the system.',
    61,
    caseLink(425),
  ],
  [
    'visit_stage_changed',
    'X-ray uploaded',
    'The wrist X-ray for Mona Said was uploaded. AI analysis started.',
    120,
    caseLink(418),
  ],
]

const admin: Seed[] = [
  [
    'account_locked',
    'Account locked',
    'karim.adel@xora-hospital.eg was locked after 5 failed sign-ins.',
    120,
    `/users/${STAFF_IDS.karim}`,
  ],
  ['system', 'AI service delayed', 'Average AI analysis time is above 5 minutes.', 6],
  [
    'system',
    'Account request pending',
    'Reception asked for a new receptionist account for Hoda Ali.',
    12,
  ],
  ['documents_ready', 'Role updated', 'Dr. Salma Nour now has the Doctor role in Emergency.', 14],
  ['documents_ready', 'Staff account created', 'Omar Nabil’s account was activated.', 60],
  [
    'documents_ready',
    'Report exported',
    'The monthly operations report (Oct 2026) is ready to download.',
    120,
  ],
]

export const seedNotifications: NotificationRow[] = [
  ...forUser(STAFF_IDS.mona, 1, 3, receptionist),
  ...forUser(STAFF_IDS.omar, 2, 3, radiographer),
  ...forUser(STAFF_IDS.karim, 3, 3, doctor),
  ...forUser(STAFF_IDS.sara, 4, 3, admin),
]
