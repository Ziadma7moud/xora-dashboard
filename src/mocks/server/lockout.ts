/** Account lockout, as the back-end does it (`services/lockout.js`). */
import { db, useDb } from '@/store/db'
import type { AccountLock, User } from '@/types/models'
import { newId } from '../ids'
import { logActivity } from './activity'

const save = (userId: string, lock: AccountLock | null) =>
  useDb.getState().update((d) => {
    const loginFailures = { ...d.loginFailures }
    if (lock) loginFailures[userId] = lock
    else delete loginFailures[userId]
    return { loginFailures }
  })

const locked = (lock: AccountLock | undefined) =>
  !!lock?.until && Date.parse(lock.until) > Date.now()

/** The `lock` of a staff member, only while locked. */
export const lockOf = (userId: string): AccountLock | undefined => {
  const lock = db().loginFailures[userId]
  return locked(lock) ? lock : undefined
}

/** Ends the locks whose time is over, each with its own log line. */
export function releaseExpiredLocks() {
  for (const [userId, lock] of Object.entries(db().loginFailures)) {
    if (!lock.until || locked(lock)) continue
    save(userId, null)
    const name = db().users.find((u) => u.id === userId)?.name
    logActivity(null, 'auth', `Account of ${name} unlocked after the lock time ended`)
  }
}

export const clearFailures = (userId: string) => save(userId, null)

/** Counts one wrong password, and locks the account when it is one too many. */
export function countFailedLogin(user: User) {
  const { security } = db().settings
  const now = new Date()
  const before = db().loginFailures[user.id]
  const lock: AccountLock = {
    failedAttempts: (before?.failedAttempts ?? 0) + 1,
    firstFailedAt: before?.firstFailedAt ?? now.toISOString(),
    lockedAt: '',
    until: '',
  }
  const attempts = lock.failedAttempts
  const locks = attempts >= (security?.lockoutThreshold ?? 5)
  if (locks) {
    lock.lockedAt = now.toISOString()
    lock.until = new Date(now.getTime() + (security?.lockoutMinutes ?? 15) * 60_000).toISOString()
  }
  save(user.id, lock)
  if (!locks) return
  logActivity(user, 'auth', `Account of ${user.name} locked after ${attempts} failed sign-ins`)
  useDb.getState().update((d) => ({
    notifications: [
      ...d.users
        .filter((u) => u.role === 'admin' && u.status === 'active')
        .map((admin) => ({
          id: newId(),
          userId: admin.id,
          type: 'account_locked' as const,
          title: 'Account locked',
          body: `${user.name}'s account was locked after ${attempts} failed sign-in attempts.`,
          link: `/users/${user.id}`,
          read: false,
          createdAt: now.toISOString(),
        })),
      ...d.notifications,
    ],
  }))
}

export function unlockAccount(userId: string, admin: User) {
  releaseExpiredLocks()
  if (!lockOf(userId)) return
  save(userId, null)
  const name = db().users.find((u) => u.id === userId)?.name
  logActivity(admin, 'users', `Unlocked the account of ${name}`)
}
