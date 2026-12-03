import { onMounted, ref } from 'vue'
import { days, trip } from '../lib/trip'
import { daysBetween, zonedDate } from '../lib/time'

export interface DayForecast {
  date: string
  short: string
  high: number
  low: number
  precip: number | null
  /** Snowfall in inches (imperial) or cm (metric). */
  snow: number | null
}

const metric = trip.units === 'metric'
/** Unit label for snowfall, and the "cold enough to snow" threshold for lows. */
export const snowUnit = metric ? ' cm' : '″'
export const freezing = metric ? 1 : 34

/** Live daily forecast for the trip dates from Open-Meteo (free, no key). Only covers the next ~16 days; before that the fallback text shows.. */
export function useForecast() {
  const data = ref<DayForecast[] | null>(null)
  const failed = ref(false)

  onMounted(async () => {
    // Open-Meteo only forecasts ~16 days ahead (and not the past); show the fallback until then.
    const today = zonedDate(new Date(), trip.timezone)
    const ahead = days.length ? daysBetween(today, days[days.length - 1].date) : -1
    if (!trip.location || ahead < 0 || ahead > 15) {
      failed.value = true
      return
    }
    const params = new URLSearchParams({
      latitude: String(trip.location.lat),
      longitude: String(trip.location.lon),
      daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,snowfall_sum',
      temperature_unit: metric ? 'celsius' : 'fahrenheit',
      precipitation_unit: metric ? 'mm' : 'inch',
      timezone: trip.timezone,
      start_date: days[0].date,
      end_date: days[days.length - 1].date,
    })
    const ctrl = new AbortController()
    const timeout = setTimeout(() => ctrl.abort(), 6000)
    try {
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: ctrl.signal })
      if (!res.ok) throw new Error(String(res.status))
      const json = await res.json()
      const d = json.daily
      if (!d?.time?.length || d.temperature_2m_max.some((v: unknown) => v == null)) throw new Error('empty')
      data.value = d.time.map((date: string, i: number) => ({
        date,
        short: days.find((x) => x.date === date)?.short ?? date.slice(5),
        high: Math.round(d.temperature_2m_max[i]),
        low: Math.round(d.temperature_2m_min[i]),
        precip: d.precipitation_probability_max?.[i] ?? null,
        snow: d.snowfall_sum?.[i] ?? null,
      }))
    } catch {
      failed.value = true
    } finally {
      clearTimeout(timeout)
    }
  })

  return { data, failed }
}
