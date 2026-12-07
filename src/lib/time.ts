/**
 * Wall-clock helpers in the trip's own timezone, independent of the visitor's.
 * Pure functions (no config import) so build scripts can use them too.
 */
const fmtCache = new Map<string, Intl.DateTimeFormat>()
function partsFmt(tz: string) {
  let f = fmtCache.get(tz)
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
    fmtCache.set(tz, f)
  }
  return f
}

/** Wall-clock parts of an instant, as seen in `tz`. */
export function zonedParts(d: Date, tz: string) {
  const p: Record<string, number> = {}
  for (const { type, value } of partsFmt(tz).formatToParts(d)) {
    if (type !== 'literal') p[type] = Number(value)
  }
  return p as { year: number; month: number; day: number; hour: number; minute: number; second: number }
}

/** "YYYY-MM-DD" for an instant, in `tz`. */
export function zonedDate(d: Date, tz: string): string {
  const p = zonedParts(d, tz)
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`
}

/** Convert a wall-clock time in `tz` ("2027-02-12", "15:00") into a real instant, DST-aware. */
export function zonedToInstant(date: string, time: string, tz: string): Date {
  const [y, mo, d] = date.split('-').map(Number)
  const [h, mi] = time.split(':').map(Number)
  const guess = Date.UTC(y, mo - 1, d, h, mi)
  const offsetAt = (t: number) => {
    const p = zonedParts(new Date(t), tz)
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - t
  }
  const first = guess - offsetAt(guess)
  return new Date(guess - offsetAt(first))
}

/** Days between two "YYYY-MM-DD" dates. */
export function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number)
  const [by, bm, bd] = b.split('-').map(Number)
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000)
}

/** "YYYY-MM-DD" n days after `date`. */
export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}

const utc = (date: string) => {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d, 12))
}
const fmt = (date: string, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...o }).format(utc(date))

export const weekdayShort = (date: string) => fmt(date, { weekday: 'short' })
export const weekdayLong = (date: string) => fmt(date, { weekday: 'long' })
export const monthShort = (date: string) => fmt(date, { month: 'short' })
export const dayOfMonth = (date: string) => Number(date.slice(8, 10))
export const year = (date: string) => Number(date.slice(0, 4))

/** "Friday, Feb 12" */
export const dayLabel = (date: string) => `${weekdayLong(date)}, ${monthShort(date)} ${dayOfMonth(date)}`

/** "Feb 12–14, 2027", "Feb 27 – Mar 1, 2027", "Dec 30, 2026 – Jan 2, 2027" */
export function dateRange(start: string, end: string): string {
  const [sy, sm] = [year(start), start.slice(5, 7)]
  const [ey, em] = [year(end), end.slice(5, 7)]
  if (start === end) return `${monthShort(start)} ${dayOfMonth(start)}, ${sy}`
  if (sy !== ey) return `${monthShort(start)} ${dayOfMonth(start)}, ${sy} – ${monthShort(end)} ${dayOfMonth(end)}, ${ey}`
  if (sm !== em) return `${monthShort(start)} ${dayOfMonth(start)} – ${monthShort(end)} ${dayOfMonth(end)}, ${ey}`
  return `${monthShort(start)} ${dayOfMonth(start)}–${dayOfMonth(end)}, ${ey}`
}

/** "15:00" → "3 PM", "16:30" → "4:30 PM" */
export function clockLabel(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const hh = h % 12 || 12
  return `${hh}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'AM' : 'PM'}`
}

/** Short zone name at that moment, e.g. "PST", "CET", "GMT+2". */
// Intl only knows US abbreviations in en-US; these read better than "GMT+9".
const ABBR: Record<string, string> = {
  'Asia/Tokyo': 'JST', 'Asia/Seoul': 'KST', 'Asia/Shanghai': 'CST', 'Asia/Hong_Kong': 'HKT',
  'Asia/Singapore': 'SGT', 'Asia/Kolkata': 'IST', 'Asia/Bangkok': 'ICT',
}

export function zoneAbbr(tz: string, at: Date): string {
  if (ABBR[tz]) return ABBR[tz]
  return (
    new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'short' })
      .formatToParts(at)
      .find((p) => p.type === 'timeZoneName')?.value ?? ''
  )
}
