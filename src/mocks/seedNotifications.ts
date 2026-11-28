import type { Role } from '@/types/domain'
import type { AppNotification } from '@/types/models'

/**
 * Notifications per role, copied from each role's Figma "Notifications / Default" page
 * (4025:7134, 4036:16716, 4044:21458, 4053:30414) and its header panel (4059:32852, 4059:32971,
 * 4059:33090, 4059:33209). Order is the order Figma draws them; it does not change when read.
 * Only the first (selected) item of each role has a details card in Figma.
 */

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString()

type Seed = Omit<AppNotification, 'id' | 'role' | 'createdAt'> & { minutes: number }

const forRole = (role: Role, seeds: Seed[]): AppNotification[] =>
  seeds.map(({ minutes, ...n }, i) => ({
    ...n,
    role,
    id: `${role}-${i + 1}`,
    createdAt: minutesAgo(minutes),
  }))

const monaWaitingFields = [
  { label: 'Patient', value: 'Mona Said' },
  { label: 'Visit', value: 'ER-2026-00418' },
  { label: 'Waiting since', value: 'Today, 09:40' },
  { label: 'Allowed waiting', value: 'Immediate' },
]

const receptionist: Seed[] = [
  {
    kind: 'critical',
    category: 'critical',
    title: 'Waiting time exceeded',
    message: 'Mona Said · ER-2026-00418 has passed the allowed waiting time.',
    read: false,
    minutes: 2,
    details: {
      description:
        'Mona Said has passed the allowed waiting time for her priority level. The doctor team has also been alerted.',
      priority: 'critical',
      timer: { state: 'overdue', label: 'Overdue +04:12' },
      fields: monaWaitingFields,
      action: { label: 'Open priority queue', to: '/reception/queue' },
    },
  },
  {
    kind: 'urgent',
    title: 'Patient called',
    message: 'Omar Khaled was called by the doctor.',
    read: false,
    minutes: 6,
  },
  {
    kind: 'attention',
    category: 'attention',
    title: 'Information missing',
    message: 'Salma Ibrahim — emergency contact is missing.',
    read: false,
    minutes: 12,
  },
  {
    kind: 'info',
    category: 'update',
    title: 'Visit created',
    message: 'Laila Mostafa was added to the priority queue.',
    read: true,
    minutes: 60,
  },
  {
    kind: 'normal',
    category: 'update',
    title: 'Priority assigned',
    message: 'Adel Ahmed was assigned Normal priority by the system.',
    read: true,
    minutes: 61,
  },
  {
    kind: 'info',
    category: 'update',
    title: 'Imaging completed',
    message: 'The X-ray for Nour Hassan is ready for the doctor.',
    read: true,
    minutes: 120,
  },
]

const radiology: Seed[] = [
  {
    kind: 'critical',
    category: 'critical',
    title: 'New critical imaging request',
    message: 'Dr. Karim Adel requested a wrist X-ray for Mona Said · ER-2026-00418.',
    panelMessage: 'Dr. Karim Adel requested a wrist X-ray for Mona Said.',
    read: false,
    minutes: 2,
    details: {
      description:
        'A critical wrist X-ray was requested for Mona Said. Verify the patient and image this request first.',
      priority: 'critical',
      timer: { state: 'almost-due', label: 'Waiting 18 min' },
      fields: [
        { label: 'Patient', value: 'Mona Said' },
        { label: 'Visit', value: 'ER-2026-00418' },
        { label: 'Requested', value: 'Today, 10:05' },
        { label: 'Requested by', value: 'Dr. Karim Adel' },
      ],
      action: { label: 'Open request', to: '/radiology/requests' },
    },
  },
  {
    kind: 'urgent',
    category: 'attention',
    title: 'AI analysis failed',
    message: 'Analysis for Karim Fouad’s forearm X-ray could not be completed.',
    panelMessage: 'Analysis for Karim Fouad could not be completed.',
    read: false,
    minutes: 6,
  },
  {
    kind: 'attention',
    category: 'attention',
    title: 'Upload interrupted',
    message: 'chest_pa.jpg for Nour Hassan was not saved. Retry the upload.',
    panelMessage: 'chest_pa.jpg for Nour Hassan was not saved.',
    read: false,
    minutes: 12,
  },
  {
    kind: 'info',
    category: 'update',
    title: 'Analysis completed',
    message: 'AI results for Hana Said were sent to the doctor.',
    read: true,
    minutes: 60,
  },
  {
    kind: 'normal',
    category: 'update',
    title: 'Request updated',
    message: 'Dr. Salma Nour changed Omar Khaled’s exam to Ankle X-ray · 2 views.',
    read: true,
    minutes: 61,
  },
  {
    kind: 'info',
    category: 'update',
    title: 'Request cancelled',
    message: 'The chest X-ray for Ali Nasser was cancelled by the doctor.',
    read: true,
    minutes: 120,
  },
]

const doctor: Seed[] = [
  {
    kind: 'critical',
    category: 'critical',
    title: 'Waiting time exceeded',
    message: 'Mona Said · ER-2026-00418 has passed the allowed waiting time.',
    read: false,
    minutes: 2,
    details: {
      description:
        'Mona Said has passed the allowed waiting time for Critical priority. Review her case now.',
      priority: 'critical',
      timer: { state: 'overdue', label: 'Overdue +04:12' },
      fields: monaWaitingFields,
      action: { label: 'Open case', to: '/doctor/cases' },
    },
  },
  {
    kind: 'urgent',
    title: 'AI analysis ready',
    message: 'AI results for Omar Khaled’s ankle X-ray are ready for your review.',
    panelMessage: 'AI results for Omar Khaled are ready for review.',
    read: false,
    minutes: 6,
  },
  {
    kind: 'attention',
    category: 'attention',
    title: 'Image needs review',
    message: 'Radiology flagged low image quality for Omar Khaled.',
    read: false,
    minutes: 12,
  },
  {
    kind: 'info',
    category: 'update',
    title: 'Case assigned',
    message: 'Laila Mostafa was assigned to you by the system.',
    panelMessage: 'Laila Mostafa was assigned to you.',
    read: true,
    minutes: 60,
  },
  {
    kind: 'normal',
    category: 'update',
    title: 'Priority assigned',
    message: 'Adel Ahmed was assigned Normal priority by the system.',
    read: true,
    minutes: 61,
  },
  {
    kind: 'info',
    category: 'update',
    title: 'X-ray uploaded',
    message: 'The wrist X-ray for Mona Said was uploaded. AI analysis started.',
    read: true,
    minutes: 120,
  },
]

const admin: Seed[] = [
  {
    kind: 'critical',
    tag: 'Security',
    category: 'critical',
    title: 'Account locked',
    message: 'karim.adel@xora-hospital.eg was locked after 5 failed sign-ins.',
    panelMessage: 'karim.adel@… was locked after 5 failed sign-ins.',
    read: false,
    minutes: 120,
    details: {
      description:
        'An account was locked after 5 failed sign-in attempts in 10 minutes. Confirm with the staff member before unlocking.',
      fields: [
        { label: 'Account', value: 'Dr. Karim Adel' },
        { label: 'Role', value: 'Doctor' },
        { label: 'Locked at', value: 'Today, 08:14' },
        { label: 'Attempts', value: '5 in 10 min' },
      ],
      action: { label: 'Review account', to: '/admin/users' },
    },
  },
  {
    kind: 'urgent',
    title: 'AI service delayed',
    message: 'Average AI analysis time is above 5 minutes.',
    read: false,
    minutes: 6,
  },
  {
    kind: 'attention',
    tag: 'Action needed',
    category: 'attention',
    title: 'Account request pending',
    message: 'Reception asked for a new receptionist account for Hoda Ali.',
    panelMessage: 'New receptionist account requested for Hoda Ali.',
    read: false,
    minutes: 12,
  },
  {
    kind: 'normal',
    category: 'update',
    title: 'Role updated',
    message: 'Dr. Salma Nour now has the Doctor role in Emergency.',
    read: true,
    minutes: 14,
  },
  {
    kind: 'info',
    category: 'update',
    title: 'Staff account created',
    message: 'Omar Nabil’s account was activated.',
    read: true,
    minutes: 60,
  },
  {
    kind: 'info',
    category: 'update',
    title: 'Report exported',
    message: 'The monthly operations report (Oct 2026) is ready to download.',
    read: true,
    minutes: 120,
  },
]

export const seedNotifications: AppNotification[] = [
  ...forRole('receptionist', receptionist),
  ...forRole('radiology', radiology),
  ...forRole('doctor', doctor),
  ...forRole('admin', admin),
]
