import type { User } from '@/types/models'
import { request, requestAll } from './client'

/** GET /users?search= */
export const getStaff = (search = '') => requestAll<User>('/users', { search })

/** GET /users/{id} */
export const getStaffMember = (id: string) => request<User>('GET', `/users/${id}`)
