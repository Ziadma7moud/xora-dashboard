/** Seed times are relative to "now" so the dashboards read like the Figma screens. */

export const secondsAgo = (s: number) => new Date(Date.now() - s * 1000).toISOString()
export const minutesAgo = (m: number) => secondsAgo(m * 60)

/** Today at hh:mm local time, for "Today, 07:52"-style values. */
export const todayAt = (hours: number, minutes: number) => {
  const d = new Date()
  d.setHours(hours, minutes, 0, 0)
  return d.toISOString()
}
