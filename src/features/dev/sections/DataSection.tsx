import {
  ActivityRow,
  CaseRow,
  ImagingHistoryRow,
  ImagingRequestRow,
  InfoField,
  PatientCard,
  PatientTableHeader,
  PatientTableRow,
  StaffRow,
  StatCard,
  StatCardSkeleton,
} from '@/components/ui'
import { DevItem, DevSection } from '../DevSection'

const patient = {
  name: 'Mona Said',
  patientId: 'PT-004182',
  ageSex: '34 · Female',
  phone: '01X XXXX XXXX',
  lastVisit: '12 Mar 2026',
}

export function DataSection() {
  return (
    <DevSection id="data" title="Cards and table rows">
      <DevItem name="Stat Card v4" node="2231:2429">
        <StatCard className="w-64" value="0" label="Label" chip="Supporting text" />
        <StatCard className="w-64" tone="critical" value="0" label="Label" chip="Supporting text" />
        <StatCard
          className="w-64"
          tone="attention"
          value="0"
          label="Label"
          chip="Supporting text"
        />
        <StatCard className="w-64" tone="success" value="0" label="Label" chip="Supporting text" />
        <StatCard className="w-64" loading />
        <StatCardSkeleton className="w-64" />
      </DevItem>
      <DevItem name="Info Field" node="4024:3125">
        <InfoField label="National ID" value="29708211234567" />
      </DevItem>
      <DevItem name="Patient Card" node="2023:630">
        <PatientCard
          name="Mona Said"
          patientId="PT-004182"
          ageSex="35 years · Female"
          phone="01X XXXX XXXX"
          onOpen={() => {}}
        />
      </DevItem>
      <DevItem
        name="Patient Table Header / Row"
        node="2164:2193 · 2164:2192"
        className="flex-col gap-0"
      >
        <div className="w-[1152px]">
          <PatientTableHeader />
          <PatientTableRow {...patient} recordComplete onView={() => {}} />
          <PatientTableRow {...patient} recordComplete={false} onView={() => {}} />
          <PatientTableRow {...patient} recordComplete selected onView={() => {}} />
        </div>
      </DevItem>
      <DevItem name="Imaging Request Row" node="4024:3146">
        <ImagingRequestRow
          className="w-[1036px]"
          patient="Mona Said"
          visit="PT-004182 · ER-2026-00418 · 35 y"
          exam="Wrist X-ray"
          view="AP + Lateral · Left"
          requestedBy="Dr. Karim Adel"
          requestedAt="Requested 10:05"
          status="imaging-pending"
          onOpen={() => {}}
        />
      </DevItem>
      <DevItem name="Case Row" node="4024:3171">
        <CaseRow
          className="w-[1036px]"
          patient="Mona Said"
          visit="ER-2026-00418 · 34 y"
          complaint="Left wrist pain after a fall"
          priority="critical"
          timer={{ state: 'overdue', label: 'Overdue +04:12' }}
          status="ai-completed"
          onOpen={() => {}}
        />
      </DevItem>
      <DevItem name="Staff Row" node="4024:3196">
        <StaffRow
          className="w-[1036px]"
          name="Dr. Karim Adel"
          email="karim.adel@xora-hospital.eg"
          role="Doctor"
          department="Emergency"
          status="active"
          lastActive="Today, 09:12"
          onView={() => {}}
        />
      </DevItem>
      <DevItem name="Activity Row" node="4024:3213">
        <ActivityRow
          className="w-[1036px]"
          time="Today, 10:42"
          user="Omar Nabil"
          userRole="Radiology Technician"
          action="Uploaded X-ray for ER-2026-00418"
          module="Imaging"
          result="success"
        />
      </DevItem>
      <DevItem name="Imaging History Row" node="4024:3227">
        <ImagingHistoryRow
          className="w-[1036px]"
          date="12 Nov, 10:14"
          patient="Mona Said"
          visit="ER-2026-00418"
          exam="Wrist X-ray · AP + Lateral"
          files={['wrist_left_ap.jpg', 'wrist_left_lat.jpg']}
          status="ai-completed"
          onView={() => {}}
        />
      </DevItem>
    </DevSection>
  )
}
