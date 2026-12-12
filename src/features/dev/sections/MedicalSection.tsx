import {
  AIResultCard,
  PendingTag,
  QueueItem,
  UploadArea,
  XrayViewer,
  type AIResultState,
  type UploadState,
} from '@/components/ui'
import { DevItem, DevSection } from '../DevSection'

const sampleBox = [
  { x: 50, y: 21, width: 37.5, height: 31.25, label: 'AI: suspected area (sample)' },
]
const file = { name: 'wrist_left_ap.jpg', size: '2.4 MB', type: 'JPG' }

const aiStates: AIResultState[] = [
  'waiting',
  'processing',
  'completed',
  'doctor-review',
  'failed',
  'escalation',
  'escalated',
  'missing',
]
const uploadStates: UploadState[] = [
  'empty',
  'file-selected',
  'invalid-type',
  'too-large',
  'missing-file',
  'duplicate',
  'uploading',
  'success',
  'failed',
]

const subtitle = 'ER-2026-00425 · 27 years (sample)'

export function MedicalSection() {
  return (
    <DevSection id="medical" title="Medical and upload components">
      <DevItem name="X-ray Viewer" node="2021:610" className="grid grid-cols-2">
        <XrayViewer boxes={sampleBox} />
        <XrayViewer boxes={sampleBox} overlayDefault />
        <XrayViewer boxes={sampleBox} lowQuality />
        <XrayViewer state="loading" />
        <XrayViewer state="missing" onNotifyRadiology={() => {}} />
        <XrayViewer
          state="missing"
          notified="Radiology was notified to upload the missing Lateral view."
        />
        <XrayViewer state="error" onRetry={() => {}} />
      </DevItem>
      <DevItem name="AI Result Card" node="2021:795">
        {aiStates.map((state) => (
          <AIResultCard
            key={state}
            state={state}
            percent={78}
            sample
            className="w-[360px]"
            onRetry={() => {}}
            onEscalate={() => {}}
            onRequestAnalysis={() => {}}
            onOpenViewer={() => {}}
          />
        ))}
      </DevItem>
      <DevItem
        name="Upload Area (drag a file onto the first one)"
        node="2021:931"
        className="grid grid-cols-2"
      >
        {uploadStates.map((state) => (
          <UploadArea
            key={state}
            state={state}
            file={state === 'too-large' ? { ...file, size: '34 MB' } : file}
            progress={62}
          />
        ))}
      </DevItem>
      <DevItem name="Queue Item" node="2023:1145" className="flex-col">
        <QueueItem
          className="w-[760px]"
          position={1}
          name="Youssef Adel"
          subtitle={subtitle}
          priority="normal"
          timer={{ state: 'normal', label: '12:45 waiting' }}
          status="waiting"
        />
        <QueueItem
          className="w-[760px]"
          position={2}
          name="Youssef Adel"
          subtitle={subtitle}
          priority="urgent"
          aiUnavailable
          timer={{ state: 'normal', label: '08:20 waiting' }}
          status="waiting"
        />
        <QueueItem
          className="w-[760px]"
          position={3}
          name="Youssef Adel"
          subtitle={subtitle}
          priority="critical"
          timer={{ state: 'normal', label: '01:05 waiting' }}
          status="waiting"
        />
        <QueueItem
          className="w-[760px]"
          position={4}
          name="Youssef Adel"
          subtitle={subtitle}
          priority="urgent"
          timer={{ state: 'overdue', label: 'Overdue +04:12' }}
          status="waiting"
        />
        <QueueItem
          className="w-[760px]"
          position={5}
          name="Youssef Adel"
          subtitle={subtitle}
          priority="urgent"
          timer={{ state: 'normal', label: '09:30 waiting' }}
          status="called"
        />
        <QueueItem
          className="w-[760px]"
          position={6}
          name="Youssef Adel"
          subtitle={subtitle}
          priority="critical"
          timer={{ state: 'stopped', label: 'Seen after 01:40' }}
          status="being-reviewed"
        />
        <QueueItem
          className="w-[760px]"
          position={7}
          name="Youssef Adel"
          subtitle={subtitle}
          priority="normal"
          timer={{ state: 'stopped', label: 'Seen after 08:30' }}
          status="completed"
        />
        <QueueItem
          className="w-[760px]"
          position={8}
          name="Youssef Adel"
          subtitle={subtitle}
          missingInfo="Missing: contact number"
          priority="normal"
          timer={{ state: 'normal', label: '05:00 waiting' }}
          status="missing-information"
        />
        <QueueItem
          className="w-[760px]"
          position={9}
          name="Youssef Adel"
          subtitle={subtitle}
          fairness
          priority="normal"
          timer={{ state: 'almost-due', label: '02:10 left' }}
          status="waiting"
        />
      </DevItem>
      <DevItem
        name="Queue Item — Priority Queue page (plain, selected)"
        node="2554:47241"
        className="flex-col"
      >
        <QueueItem
          plain
          selected
          onClick={() => {}}
          className="w-[760px]"
          position={1}
          name="Mona Said"
          subtitle="ER-2026-00418 · 35 years"
          priority="critical"
          timer={{ state: 'overdue', label: 'Overdue +04:12' }}
          status="waiting"
        />
        <QueueItem
          plain
          onClick={() => {}}
          className="w-[760px]"
          position={2}
          name="Nour Hassan"
          subtitle="ER-2026-00419 · 19 years"
          priority="critical"
          timer={{ state: 'stopped', label: 'Seen after 01:40' }}
          status="being-reviewed"
        />
      </DevItem>
      <DevItem name="Pending Tag" node="2179:2015">
        <PendingTag />
        <PendingTag type="timer" />
        <PendingTag size="regular" />
        <PendingTag size="regular" square />
        <PendingTag size="regular" type="timer" />
        <PendingTag size="regular" type="timer" label="Imaging Pending" />
      </DevItem>
    </DevSection>
  )
}
