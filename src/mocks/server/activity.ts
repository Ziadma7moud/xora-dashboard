/** The admin's audit log. Entries name patients and visits by code only, never by name. */
import { newId } from '../ids'
import { useDb } from '@/store/db'
import type { User } from '@/types/models'

type Actor = Pick<User, 'id'> | null

/** Adds one line; `null` is the system's own step (the AI service, for example). */
export function logActivity(
  actor: Actor,
  module: string,
  action: string,
  result: 'success' | 'failed' = 'success',
) {
  useDb.getState().update((d) => ({
    activityLogs: [
      {
        id: newId(),
        at: new Date().toISOString(),
        userId: actor?.id ?? null,
        module,
        action,
        result,
      },
      ...d.activityLogs,
    ],
  }))
}
