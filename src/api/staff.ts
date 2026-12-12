import type { User } from '@/types/models'
import { request } from './client'

/** GET /users/{id} */
export const getStaffMember = (id: string) => request<User>('GET', `/users/${id}`)
