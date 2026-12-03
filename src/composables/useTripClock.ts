import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { days, trip } from '../lib/trip'
import { daysBetween, zonedDate, zonedToInstant } from '../lib/time'

const TZ = trip.timezone
const checkIn = zonedToInstant(trip.stay.checkIn.date, trip.stay.checkIn.time, TZ)
const lastDay = days[days.length - 1]?.date ?? trip.stay.checkOut.date
const tripEnd = zonedToInstant(lastDay, '23:59', TZ)

// Precompute every item's time window once (Intl conversions are not free).
const windows = days.flatMap((day) =>
  day.items.map((it, index) => {
    const start = zonedToInstant(day.date, it.start, TZ).getTime()
    const end = it.end ? zonedToInstant(day.date, it.end, TZ).getTime() : start + 60 * 60 * 1000
    return { day: day.id, index, start, end }
  }),
)

// Preview any moment: append ?now=2027-02-13T14:00 (trip-local time) to the URL.
function overrideNow(): number | null {
  if (typeof location === 'undefined') return null
  const v = new URLSearchParams(location.search).get('now')
  if (!v) return null
  const [d, t = '00:00'] = v.split('T')
  const offset = zonedToInstant(d, t, TZ).getTime() - Date.now()
  return Number.isFinite(offset) ? offset : null
}

const now = ref(Date.now())
let users = 0
let timer: ReturnType<typeof setInterval> | undefined
const skew = overrideNow() ?? 0

function tick() {
  now.value = Date.now() + skew
}

/** Shared, ticking trip clock. One interval no matter how many components use it. */
export function useTripClock(intervalMs = 1000) {
  onMounted(() => {
    tick()
    if (users++ === 0) timer = setInterval(tick, intervalMs)
  })
  onBeforeUnmount(() => {
    if (--users === 0 && timer) clearInterval(timer)
  })

  const phase = computed<'before' | 'during' | 'after'>(() => {
    if (now.value < checkIn.getTime()) return 'before'
    if (now.value <= tripEnd.getTime()) return 'during'
    return 'after'
  })

  const remaining = computed(() => {
    const ms = Math.max(0, checkIn.getTime() - now.value)
    const s = Math.floor(ms / 1000)
    return {
      days: Math.floor(s / 86400),
      hours: Math.floor((s % 86400) / 3600),
      minutes: Math.floor((s % 3600) / 60),
      seconds: s % 60,
    }
  })

  const todayId = computed<string | null>(() => {
    const today = zonedDate(new Date(now.value), TZ)
    return days.find((d) => d.date === today)?.id ?? null
  })

  const dayNumber = computed(() => {
    const i = days.findIndex((d) => d.id === todayId.value)
    return i >= 0 ? i + 1 : null
  })

  /** The item happening right now, or the next one coming up. */
  const focusItem = computed<{ day: string; index: number; state: 'now' | 'next' } | null>(() => {
    for (const w of windows) {
      if (now.value >= w.start && now.value < w.end) return { day: w.day, index: w.index, state: 'now' }
      if (now.value < w.start) return { day: w.day, index: w.index, state: 'next' }
    }
    return null
  })

  /** Nights until check-in day, counted in the trip's calendar days. */
  const sleeps = computed(() => daysBetween(zonedDate(new Date(now.value), TZ), trip.stay.checkIn.date))

  return { now, phase, remaining, todayId, dayNumber, focusItem, checkIn, sleeps }
}
