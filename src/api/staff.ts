import { db } from '@/store/db'
import type { Staff } from '@/types/models'
import { ApiError, mock } from './client'

/** GET /staff?search= */
export function getStaff(search = ''): Promise<Staff[]> {
  return mock(() => {
    const q = search.trim().toLowerCase()
    return db().staff.filter(
      (s) => !q || s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q),
    )
  })
}

/** GET /staff/:id */
export function getStaffMember(id: string): Promise<Staff> {
  return mock(() => {
    const member = db().staff.find((s) => s.id === id)
    if (!member) throw new ApiError('Staff member not found.', 404)
    return member
  })
}
