/**
 * Turns the raw trip config into everything the site displays: day labels, the date
 * range, the season, and default copy. Pure, so the Vite plugin and scripts share it.
 */
import { getScene, scenes, type Season } from '../scene/index.ts'
import { clockLabel, dateRange, dayLabel, dayOfMonth, monthShort, weekdayShort, year } from './time.ts'
import type { Copy, DayConfig, TripConfig } from './types.ts'

export interface TripDay extends DayConfig {
  /** Stable id (the date). */
  id: string
  /** "Fri" */
  short: string
  /** "Friday, Feb 12" */
  label: string
  /** "12" */
  dom: number
}

export interface Overrides {
  scene?: string | null
  palette?: string | null
  season?: string | null
}

const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** Winter-ish months (Nov–Mar), flipped for the southern hemisphere. */
export function seasonFor(date: string, lat = 45): Season {
  const m = Number(date.slice(5, 7))
  const northernWinter = m >= 11 || m <= 3
  return (lat >= 0 ? northernWinter : !northernWinter) ? 'winter' : 'summer'
}

/** "Alex & Sam", "Alex, Sam & Jo", "Alex" */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`
}

export function resolveTrip(config: TripConfig, o: Overrides = {}) {
  const sceneId = o.scene && o.scene in scenes ? o.scene : config.scene
  const scene = getScene(sceneId)
  const paletteId = o.palette || config.palette
  const first = config.days[0]?.date ?? config.stay.checkIn.date
  const last = config.days[config.days.length - 1]?.date ?? config.stay.checkOut.date

  const wanted = (o.season as Season) || config.season || seasonFor(first, config.location?.lat)
  const season: Season = scene.seasons.includes(wanted) ? wanted : scene.seasons[0]
  const snow = o.season || o.scene ? season === 'winter' : (config.snow ?? season === 'winter')

  const days: TripDay[] = config.days.map((d) => ({
    ...d,
    id: d.date,
    short: weekdayShort(d.date),
    label: dayLabel(d.date),
    dom: dayOfMonth(d.date),
  }))

  const names = config.people.map((p) => p.name)
  const tripType =
    config.tripType ?? (config.people.some((p) => p.kid) ? 'family' : names.length === 2 ? 'couple' : 'friends')
  const couple = tripType === 'couple'
  const who = { couple: names.length === 2 ? ', just the two of us' : '', family: ', the whole family', friends: ', the whole crew' }[tripType]
  const month = Number(first.slice(5, 7))
  const christmassy = season === 'winter' && month === 12
  const weekend = days.length <= 3 && days.some((d) => ['Fri', 'Sat', 'Sun'].includes(d.short))
  const n = days.length

  const copy: Copy = {
    tagline: {
      couple: christmassy ? 'our cozy little Christmas getaway' : season === 'winter' ? 'our cozy little getaway' : 'our little escape',
      family: christmassy ? 'our cozy family Christmas' : season === 'winter' ? 'our cozy family getaway' : 'our family escape',
      friends: christmassy ? 'the crew’s Christmas getaway' : season === 'winter' ? 'the crew’s cozy getaway' : 'the crew’s big escape',
    }[tripType],
    glanceTitle: weekend ? 'the weekend at a glance' : 'the trip at a glance',
    itineraryIntro: `${WORDS[n] ?? n} ${n === 1 ? 'day' : 'days'}${who}, no rush. Today and the next stop light up on their own.`,
    packingTitle: season === 'winter' ? 'Pack the cozy stuff' : 'Pack the sunny stuff',
    packedMessage: `all packed! ${config.title}, here we come`,
    memoriesTitle: { couple: 'Memories of us', family: 'Family memories', friends: 'Memories of the crew' }[tripType],
    memoriesSubtitle: {
      couple: 'Every trip that got us here.',
      family: 'Every family trip that got us here.',
      friends: 'The crew, through the years.',
    }[tripType],
    noteSignoff: tripType === 'friends' ? 'Cheers,' : 'Love,',
    galleryTitle: `${config.title}, in photos`,
    footerLine: `${season === 'winter' ? 'Here’s to cozy nights, twinkly lights' : 'Here’s to sunny days, warm nights'} and many more ${{ couple: 'trips together', family: 'family trips', friends: 'trips with this crew' }[tripType]}.`,
    footerSmall: `made with ${tripType === 'friends' ? 'good company' : 'love'} (and a lot of ${season === 'winter' ? 'cocoa' : 'sunscreen'})`,
    footerWhen: christmassy ? `Christmas ${year(first)}` : `${MONTHS[month - 1]} ${year(first)}`,
    sceneHint: `psst… tap ${scene.tapWhat}`,
    countdownTo: 'check-in',
    sleepsMany: tripType === 'friends' ? '{n} days till we’re all together!' : 'only {n} more sleeps!',
    sleepsOne: tripType === 'friends' ? 'tomorrow, we’re all together!' : 'just one more sleep!',
    ...config.copy,
  }

  return {
    config,
    tripType,
    couple,
    /** The little doodle sprinkled around the page: hearts for couples, stars otherwise. */
    accent: (couple ? 'heart' : 'star') as 'heart' | 'star',
    sceneId: scene.id,
    scene,
    paletteId,
    season,
    snow,
    days,
    names,
    namesLine: joinNames(names),
    /** Everyone including the pet: "Alex, Sam & Biscuit" */
    everyoneLine: joinNames(config.pet ? [...names, config.pet.name] : names),
    pet: config.pet ?? null,
    dates: dateRange(first, last),
    /** "Feb 12" */
    startShort: `${monthShort(first)} ${dayOfMonth(first)}`,
    checkInLabel: clockLabel(config.stay.checkIn.time),
    checkOutLabel: clockLabel(config.stay.checkOut.time),
    unlisted: config.unlisted !== false,
    copy,
  }
}


export type ResolvedTrip = ReturnType<typeof resolveTrip>
