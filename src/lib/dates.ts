/** Date / time formats used across the Figma screens (English, 24-hour clock). */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAY_MS = 86_400_000

const pad = (n: number) => String(n).padStart(2, '0')
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()

const CAIRO_CLOCK = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Cairo',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

/** Where today starts in Cairo, which is the server's "today". */
export function cairoMidnight(now = new Date()): string {
  const [h = 0, m = 0, s = 0] = CAIRO_CLOCK.format(now).split(':').map(Number)
  const wholeSeconds = Math.floor(now.getTime() / 1000) * 1000
  return new Date(wholeSeconds - (h * 3600 + m * 60 + s) * 1000).toISOString()
}

/** "Since 00:00 Cairo time" — the window of the "today" figures. */
export function sinceCairo(iso: string | null | undefined): string {
  if (!iso) return 'Today'
  return `Since ${CAIRO_CLOCK.format(new Date(iso)).slice(0, 5)} Cairo time`
}

/** Whole calendar days between `iso` and now (0 = today). */
export function daysAgo(iso: string, now = new Date()): number {
  return Math.round((startOfDay(now) - startOfDay(new Date(iso))) / DAY_MS)
}

/** Local calendar day as `YYYY-MM-DD` (date inputs and day filters). */
export function isoDay(value: string | Date = new Date()): string {
  const d = new Date(value)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** "14 Feb 2023" */
export function formatDate(iso: string): string {
  const d = new Date(iso)
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

/** "07:52" */
export function formatTime(iso: string): string {
  const d = new Date(iso)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** "Today" / "Yesterday" / "12 Oct 2026" — list group headers. */
export function dayLabel(iso: string): string {
  const days = daysAgo(iso)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return formatDate(iso)
}

/** "Today, 07:52" — Info Field values such as Last login. */
export function formatDayTime(iso: string): string {
  return `${dayLabel(iso)}, ${formatTime(iso)}`
}

/** "today at 13:58" — used inside sentences ("Received today at 13:58"). */
export function formatDayTimeInline(iso: string): string {
  const days = daysAgo(iso)
  const day = days === 0 ? 'today' : days === 1 ? 'yesterday' : formatDate(iso)
  return `${day} at ${formatTime(iso)}`
}

/** "32 days ago" / "today" / "yesterday". */
export function daysAgoLabel(iso: string): string {
  const days = daysAgo(iso)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  return `${days} days ago`
}
