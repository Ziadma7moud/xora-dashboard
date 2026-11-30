import { useState } from 'react'
import {
  AccountMenu,
  AppHeader,
  Button,
  FilterChip,
  NotificationBell,
  NotificationItem,
  PageTitle,
  Pagination,
  Sidebar,
  Stepper,
  Tabs,
  UserMenuTrigger,
} from '@/components/ui'
import { navigation } from '@/config/navigation'
import type { NotificationKind, Role } from '@/types/domain'
import { DevItem, DevSection } from '../DevSection'

const notifications: { kind: NotificationKind; title: string; message: string }[] = [
  {
    kind: 'critical',
    title: 'Waiting time exceeded',
    message: 'Mona Said · ER-2026-00418 has passed the allowed waiting time.',
  },
  { kind: 'urgent', title: 'Patient called', message: 'Omar Khaled was called by the doctor.' },
  {
    kind: 'normal',
    title: 'Case completed',
    message: 'Youssef Adel · ER-2026-00425 was marked completed.',
  },
  {
    kind: 'attention',
    title: 'Information missing',
    message: 'Salma Ibrahim — emergency contact is missing.',
  },
  { kind: 'activity', title: 'New imaging request', message: 'A knee X-ray was requested.' },
  {
    kind: 'info',
    title: 'Visit created',
    message: 'Laila Mostafa was added to the priority queue.',
  },
]

const sidebars: { role: Role; active: string }[] = [
  { role: 'receptionist', active: '/reception' },
  { role: 'radiographer', active: '/radiology/requests' },
  { role: 'doctor', active: '/doctor' },
  { role: 'admin', active: '/admin/users' },
]

export function NavigationSection() {
  const [tab, setTab] = useState('all')
  const [chip, setChip] = useState('All')
  const [page, setPage] = useState(1)

  return (
    <DevSection id="navigation" title="Navigation and header">
      <DevItem name="Sidebar v5 (one per role)" node="4022:5038">
        {sidebars.map(({ role, active }) => (
          <div key={role} className="h-[1024px]">
            <Sidebar items={navigation[role]} activePath={active} />
          </div>
        ))}
      </DevItem>
      <DevItem name="App Header v5" node="4022:5255" className="flex-col">
        <AppHeader
          className="w-[1132px]"
          searchPlaceholder="Search cases or patients"
          notificationCount={5}
          user={{ name: 'Dr. Karim Adel', title: 'Emergency Physician' }}
        />
        <AppHeader
          className="w-[1132px]"
          breadcrumb={['Dashboard', 'Page']}
          notificationCount={5}
          notificationsOpen
          user={{ name: 'Dr. Karim Adel', title: 'Emergency Physician' }}
          accountMenuOpen
        />
      </DevItem>
      <DevItem name="Notification Bell" node="2032:869">
        <NotificationBell />
        <NotificationBell count={3} />
        <NotificationBell count={12} />
        <NotificationBell count={3} open />
        <NotificationBell count={3} disabled />
      </DevItem>
      <DevItem name="User Menu Trigger" node="2032:911">
        <UserMenuTrigger name="Sample User" title="Receptionist" />
        <UserMenuTrigger name="Sample User" title="Receptionist" open />
        <UserMenuTrigger name="Sample User" title="Receptionist" disabled />
      </DevItem>
      <DevItem name="Account Menu" node="2032:1072">
        <AccountMenu name="Sample User" email="user@hospital.example" roleLabel="Receptionist" />
        <AccountMenu
          name="Sample User"
          email="user@hospital.example"
          roleLabel="Receptionist"
          current="profile"
        />
        <AccountMenu
          name="Sample User"
          email="user@hospital.example"
          roleLabel="Receptionist"
          current="password"
        />
      </DevItem>
      <DevItem name="Notification Item v3" node="2165:2246" className="grid grid-cols-3">
        {notifications.map((n) => (
          <div key={n.kind} className="contents">
            <NotificationItem {...n} time="2 min" className="w-[440px]" />
            <NotificationItem {...n} time="1 h" read className="w-[440px]" />
            <NotificationItem {...n} time="1 h" selected className="w-[440px]" />
          </div>
        ))}
        <NotificationItem
          kind="critical"
          tag="Security"
          title="Account locked"
          message="karim.adel@… was locked after 5 failed sign-ins."
          time="2 h"
          selected
          className="w-[440px]"
        />
      </DevItem>
      <DevItem name="Page title" node="4025:7227" className="flex-col">
        <PageTitle
          title="Notifications"
          subtitle="Queue alerts, case updates and reminders for your shift."
          actions={<Button variant="neutral">Mark all as read</Button>}
          className="w-full"
        />
      </DevItem>
      <DevItem name="Tab · Filter Chip" node="2019:904 · 2032:1282" className="flex-col">
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { value: 'all', label: 'Tab' },
            { value: 'b', label: 'Tab' },
            { value: 'c', label: 'Tab' },
            { value: 'd', label: 'Tab', disabled: true },
          ]}
        />
        <div className="flex gap-3">
          {['All', 'Critical', 'Urgent', 'Normal'].map((label) => (
            <FilterChip key={label} selected={chip === label} onClick={() => setChip(label)}>
              {label}
            </FilterChip>
          ))}
        </div>
      </DevItem>
      <DevItem name="Stepper" node="2164:2282" className="flex-col">
        {[1, 2, 3].map((current) => (
          <Stepper
            key={current}
            steps={['Patient', 'Visit details', 'Review & confirm']}
            current={current}
            className="w-[640px]"
          />
        ))}
      </DevItem>
      <DevItem name="Pagination" node="2015:303" className="flex-col">
        <Pagination
          page={page}
          pageSize={4}
          total={48}
          onPageChange={setPage}
          itemLabel="patients"
          className="w-[880px]"
        />
        <Pagination
          page={5}
          pageSize={4}
          total={48}
          onPageChange={() => {}}
          itemLabel="patients"
          className="w-[880px]"
        />
        <Pagination
          page={12}
          pageSize={4}
          total={48}
          onPageChange={() => {}}
          itemLabel="patients"
          className="w-[880px]"
        />
      </DevItem>
    </DevSection>
  )
}
