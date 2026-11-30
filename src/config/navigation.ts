import {
  Activity,
  ChartColumn,
  ClipboardList,
  History,
  House,
  Image,
  List,
  Settings,
  Shield,
  Users,
  Building2,
  type LucideIcon,
} from 'lucide-react'
import type { Role } from '@/types/domain'

export type NavEntry = { label: string; to: string; icon: LucideIcon }

/** Sidebar items per role, copied from Figma "sidebar" (2295:20420) and "Sidebar v5" (4022:5038). */
export const navigation: Record<Role, NavEntry[]> = {
  receptionist: [
    { label: 'Dashboard', to: '/reception', icon: House },
    { label: 'Patient Management', to: '/reception/patients', icon: Users },
    { label: 'Emergency Visits', to: '/reception/visits', icon: Activity },
    { label: 'Priority Queue', to: '/reception/queue', icon: List },
  ],
  radiographer: [
    { label: 'Dashboard', to: '/radiology', icon: House },
    { label: 'Imaging Requests', to: '/radiology/requests', icon: Image },
    { label: 'Imaging History', to: '/radiology/history', icon: History },
  ],
  doctor: [
    { label: 'Dashboard', to: '/doctor', icon: House },
    { label: 'Priority Queue', to: '/doctor/queue', icon: List },
    { label: 'Assigned Cases', to: '/doctor/cases', icon: ClipboardList },
  ],
  admin: [
    { label: 'Dashboard', to: '/admin', icon: House },
    { label: 'User Management', to: '/admin/users', icon: Users },
    { label: 'Roles & Permissions', to: '/admin/roles', icon: Shield },
    { label: 'Departments', to: '/admin/departments', icon: Building2 },
    { label: 'System Activity', to: '/admin/activity', icon: Activity },
    { label: 'Reports', to: '/admin/reports', icon: ChartColumn },
    { label: 'Settings', to: '/admin/settings', icon: Settings },
  ],
}
