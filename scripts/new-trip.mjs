#!/usr/bin/env node
// `yarn new-trip`: answer a few questions and get a fresh src/trip.config.ts
// with a skeleton itinerary, tips and packing list to fill in.
// Your old config is saved to .trip.config.backup.ts first.
import { copyFileSync, existsSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'

const root = fileURLToPath(new URL('..', import.meta.url))
const CONFIG = `${root}src/trip.config.ts`
const BACKUP = `${root}.trip.config.backup.ts`

// Interactive in a terminal; when answers are piped in (one per line), read them as a queue.
const piped = !stdin.isTTY
const rl = piped ? null : createInterface({ input: stdin, output: stdout })
const queue = piped ? (await new Response(stdin).text()).split('\n') : []
const question = async (q) => {
  if (!piped) return rl.question(q)
  const a = queue.shift() ?? ''
  stdout.write(`${q}${a}\n`)
  return a
}
const c = { dim: (s) => `\x1b[2m${s}\x1b[0m`, bold: (s) => `\x1b[1m${s}\x1b[0m`, green: (s) => `\x1b[32m${s}\x1b[0m` }

async function ask(q, def = '', check) {
  for (;;) {
    const a = (await question(`${c.bold(q)}${def ? c.dim(` (${def})`) : ''} `)).trim() || def
    const err = check?.(a)
    if (!err) return a
    console.log(`  ${err}`)
    if (piped && !queue.length) process.exit(1)
  }
}
async function yes(q, def = true) {
  const a = (await ask(`${q} ${def ? '[Y/n]' : '[y/N]'}`)).toLowerCase()
  return a ? a.startsWith('y') : def
}
async function pick(q, options, def = 0) {
  console.log(c.bold(q))
  options.forEach((o, i) => console.log(`  ${i + 1}. ${o.label}${o.hint ? c.dim(`  ${o.hint}`) : ''}`))
  const n = await ask('  Choose', String(def + 1), (a) => (options[Number(a) - 1] ? '' : `Pick 1–${options.length}`))
  return options[Number(n) - 1].value
}

const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T12:00:00Z`))
const isTime = (s) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s)
const addDays = (d, n) => {
  const [y, m, dd] = d.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, dd + n)).toISOString().slice(0, 10)
}
const daysBetween = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000)
const clock = (t) => {
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
const seasonFor = (date, lat = 45) => {
  const m = Number(date.slice(5, 7))
  const nw = m >= 11 || m <= 3
  return (lat >= 0 ? nw : !nw) ? 'winter' : 'summer'
}

/** Serialize to a TypeScript object literal (unquoted keys, single-quoted strings). */
function ts(v, ind = '') {
  const next = `${ind}  `
  if (v === null) return 'null'
  if (Array.isArray(v)) {
    if (!v.length) return '[]'
    if (v.every((x) => typeof x !== 'object')) {
      const one = `[${v.map((x) => ts(x)).join(', ')}]`
      if (one.length < 70) return one
    }
    return `[\n${v.map((x) => `${next}${ts(x, next)},`).join('\n')}\n${ind}]`
  }
  if (typeof v === 'object') {
    const e = Object.entries(v).filter(([, x]) => x !== undefined)
    if (!e.length) return '{}'
    const key = (k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : `'${k}'`)
    if (e.every(([, x]) => x === null || typeof x !== 'object')) {
      const one = `{ ${e.map(([k, x]) => `${key(k)}: ${ts(x)}`).join(', ')} }`
      if (one.length + ind.length < 90) return one
    }
    return `{\n${e.map(([k, x]) => `${next}${key(k)}: ${ts(x, next)},`).join('\n')}\n${ind}}`
  }
  if (typeof v === 'string') {
    if (v.includes('\n')) return `\`${v.replace(/[`\\$]/g, (m) => `\\${m}`)}\``
    return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
  }
  return String(v)
}

const SCENES = [
  { value: 'snowy-village', label: 'Snowy village', hint: 'half-timbered houses, a church, string lights (winter)' },
  { value: 'mountain-cabin', label: 'Mountain lake cabin', hint: 'A-frame on a lake, peaks behind (winter or summer)' },
  { value: 'beach', label: 'Beach', hint: 'beach bar, beach huts, palms, a sailboat (summer)' },
  { value: 'city', label: 'City old town', hint: 'townhouses, cafés, lamps, a skyline (winter or summer)' },
  { value: 'countryside', label: 'Countryside & vineyards', hint: 'farmhouse, cypress lane, pergola (winter or summer)' },
  { value: 'japan-alps', label: 'Japanese alps village', hint: 'thatched farmhouse, torii, ryokan, chairlift (winter)' },
]
const PALETTES = [
  { value: 'christmas', label: 'Christmas', hint: 'pine, cranberry, gold' },
  { value: 'alpine', label: 'Alpine', hint: 'spruce, rust, amber' },
  { value: 'coastal', label: 'Coastal', hint: 'navy, coral, sunshine' },
  { value: 'tuscan', label: 'Tuscan', hint: 'olive, terracotta, ochre' },
  { value: 'metro', label: 'Metro', hint: 'ink blue, rose, marigold' },
  { value: 'japan', label: 'Japan', hint: 'indigo, vermilion, gold' },
]
const SCENE_SEASONS = {
  'snowy-village': ['winter'],
  beach: ['summer'],
  'mountain-cabin': ['winter', 'summer'],
  city: ['summer', 'winter'],
  countryside: ['summer', 'winter'],
  'japan-alps': ['winter'],
}
const PALETTE_FOR = { 'snowy-village': 'christmas', 'mountain-cabin': 'alpine', beach: 'coastal', city: 'metro', countryside: 'tuscan', 'japan-alps': 'japan' }

console.log(`\n${c.bold('✈  New trip')}  ${c.dim('Press Enter to accept the suggestion in (brackets).')}\n`)

if (existsSync(CONFIG)) {
  if (!(await yes('This replaces src/trip.config.ts (a backup is saved first). Continue?'))) process.exit(0)
}

// --- Where ---------------------------------------------------------------
const title = await ask('Where are you going?', '', (a) => (a ? '' : 'Type a place name, e.g. Lake Tahoe'))
let place = title
let timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
let location = null
let units = 'metric'
let country = ''

if (await yes('Look up its timezone and coordinates online (Open-Meteo, free, no account)?')) {
  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({ name: title, count: '5', language: 'en', format: 'json' })}`,
      { signal: AbortSignal.timeout(8000) },
    )
    const hits = (await res.json()).results ?? []
    if (!hits.length) console.log('  No match found; you can fill these in by hand later.')
    else {
      const hit = await pick(
        'Which one?',
        hits.map((h) => ({ value: h, label: [h.name, h.admin1, h.country].filter(Boolean).join(', ') })),
      )
      place = [hit.name, hit.admin1 && hit.admin1 !== hit.name ? hit.admin1 : hit.country].filter(Boolean).join(', ')
      timezone = hit.timezone ?? timezone
      location = { lat: Math.round(hit.latitude * 1e4) / 1e4, lon: Math.round(hit.longitude * 1e4) / 1e4 }
      country = hit.country_code ?? ''
    }
  } catch {
    console.log('  Couldn’t reach the lookup; you can fill these in by hand later.')
  }
}
place = await ask('Place name for the link preview', place)
timezone = await ask('Timezone there', timezone, (a) => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: a })
    return ''
  } catch {
    return 'Use an IANA timezone, e.g. America/Los_Angeles or Europe/Paris'
  }
})
if (country === 'US' || (!country && timezone.startsWith('America/'))) units = 'imperial'

// --- When ----------------------------------------------------------------
const start = await ask('First day (YYYY-MM-DD)', '', (a) => (isDate(a) ? '' : 'Use YYYY-MM-DD, e.g. 2027-02-12'))
const end = await ask('Last day (YYYY-MM-DD)', addDays(start, 2), (a) =>
  !isDate(a) ? 'Use YYYY-MM-DD' : daysBetween(start, a) < 0 ? 'The last day can’t be before the first' : daysBetween(start, a) > 13 ? 'Two weeks max (you can add more by hand)' : '',
)

// --- Who -----------------------------------------------------------------
const names = (await ask('Who’s going? (names, comma-separated)', '', (a) => {
  const n = a.split(',').map((s) => s.trim()).filter(Boolean).length
  return n >= 1 && n <= 6 ? '' : 'One to six names, e.g. Alex, Sam'
}))
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
const tripType =
  names.length === 1
    ? 'friends'
    : await pick(
        'What kind of trip is it?',
        [
          { value: 'couple', label: 'Couple', hint: 'hearts, a love note, romantic wording' },
          { value: 'family', label: 'Family', hint: 'stars, family wording, kids drawn smaller' },
          { value: 'friends', label: 'Friends', hint: 'stars, "the crew" wording' },
        ],
        names.length === 2 ? 0 : 1,
      )
let kids = []
if (tripType === 'family') {
  const k = await ask('Which of them are kids? (names, comma-separated, or Enter for none)', '', (a) => {
    const bad = a.split(',').map((x) => x.trim()).filter((x) => x && !names.includes(x))
    return bad.length ? `Not in the list: ${bad.join(', ')}` : ''
  })
  kids = k.split(',').map((x) => x.trim()).filter(Boolean)
}
const petName = await ask('Bringing a pet? Its name, or Enter for none', '')
let pet = null
if (petName) {
  const kind = await pick(`Is ${petName} a…`, [
    { value: 'dog', label: 'Dog' },
    { value: 'cat', label: 'Cat' },
  ])
  pet = { name: petName, kind, sweater: true, pronoun: 'they' }
}

// --- Look ----------------------------------------------------------------
const roughSeason = seasonFor(start, location?.lat)
const month = Number(start.slice(5, 7))
const suggestedScene = roughSeason === 'winter' ? (month === 12 ? 'snowy-village' : 'mountain-cabin') : 'beach'
const scene = await pick('Pick a scene for the top of the page:', SCENES, SCENES.findIndex((s) => s.value === suggestedScene))
const season = SCENE_SEASONS[scene].includes(roughSeason) ? roughSeason : SCENE_SEASONS[scene][0]
const palette = await pick('Pick a colour palette:', PALETTES, PALETTES.findIndex((p) => p.value === (month === 12 && season === 'winter' ? 'christmas' : PALETTE_FOR[scene])))
const subtitle = await ask(
  'A subtitle',
  month === 12 && season === 'winter' ? 'A Christmas Weekend' : season === 'winter' ? 'A Winter Getaway' : 'A Summer Escape',
)

// --- Stay ----------------------------------------------------------------
const stayName = await ask('Where are you staying? (short, e.g. "Lakeside cabin")', 'Our stay')
const checkIn = await ask('Check-in time (24h HH:MM)', '15:00', (a) => (isTime(a) ? '' : 'Use 24h HH:MM, e.g. 15:00'))
const checkOut = await ask('Check-out time (24h HH:MM)', '11:00', (a) => (isTime(a) ? '' : 'Use 24h HH:MM, e.g. 11:00'))

let loveNote = null
const noteQ = tripType === 'couple' ? 'Add a sealed love note near the top?' : 'Add a sealed note near the top (a welcome, a surprise…)?'
if (names.length >= 2 && (await yes(noteQ, false))) {
  const grown = names.filter((n) => !kids.includes(n))
  const to = await ask('To', tripType === 'couple' ? names[1] : tripType === 'family' ? 'everyone' : 'the crew')
  const from = await ask('From', grown.find((n) => n !== to) ?? names[0])
  const body = await ask('The note (one line is fine; edit it properly in the config later)', 'Can’t wait for this one. Love you.')
  loveNote = { to, from, body }
}
rl?.close()

// --- Build the config ----------------------------------------------------
const n = daysBetween(start, end) + 1
const winter = season === 'winter'
const P = pet?.name
const days = Array.from({ length: n }, (_, i) => {
  const date = addDays(start, i)
  if (n === 1) {
    return {
      date,
      theme: 'The whole day',
      items: [
        { time: clock(checkIn), start: checkIn, icon: 'cabin', title: 'Arrive', description: 'Drop the bags and go explore.' },
        { time: 'Evening', start: '18:30', end: '21:00', icon: 'dinner', title: 'Dinner somewhere lovely', description: 'Book something nice.', tag: 'Book ahead' },
      ],
    }
  }
  if (i === 0) {
    return {
      date,
      theme: 'Arrive & settle in',
      items: [
        { time: clock(checkIn), start: checkIn, icon: 'cabin', aside: 'home sweet home', title: /^our\b/i.test(stayName) ? 'Check in' : `Check in: ${stayName}`, description: 'Unpack, get comfy, and go for a first look around.' },
        { time: 'Evening', start: '18:30', end: '21:00', icon: 'dinner', title: 'First-night dinner', description: 'Somewhere cozy and close by.', tag: 'Book ahead' },
      ],
    }
  }
  if (i === n - 1) {
    return {
      date,
      theme: 'Slow morning',
      items: [
        { time: 'Morning', start: '08:30', end: addMinutes(checkOut, -30), icon: winter ? 'mug' : 'coffee', aside: 'no alarms', title: 'Slow breakfast', description: 'One last lazy morning, then pack up.' },
        { time: clock(checkOut), start: checkOut, end: addMinutes(checkOut, 30), icon: 'suitcase', title: 'Check out', description: 'Keys back, one last photo.' },
        { time: 'Afterwards', start: addMinutes(checkOut, 30), end: addMinutes(checkOut, 180), icon: 'car', aside: 'same time next year?', title: 'Head home', description: 'Take the scenic way back.' },
      ],
    }
  }
  return {
    date,
    theme: i === 1 ? 'The big day' : 'Explore',
    items: [
      { time: 'Morning', start: '09:00', end: '12:00', icon: 'coffee', title: 'Coffee & a wander', description: 'Fill this in: a café, a walk, a market…' },
      { time: 'Afternoon', start: '12:30', end: '17:00', icon: scene === 'beach' ? 'beach' : winter ? 'hike' : 'camera', title: scene === 'beach' ? 'Beach time' : 'An adventure', description: 'Fill this in: the main thing you want to do today.' },
      { time: 'Evening', start: '18:30', end: '22:00', icon: 'dinner', title: 'Dinner', description: 'Fill this in.' },
    ],
  }
})
function addMinutes(t, m) {
  const [h, mm] = t.split(':').map(Number)
  const total = Math.min(23 * 60 + 59, Math.max(0, h * 60 + mm + m))
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

const tips = [
  {
    icon: 'car',
    title: 'Getting there',
    items: [
      winter ? 'Check road conditions before you leave; mountain roads may need **chains or 4WD**.' : 'Leave early to beat the traffic.',
      'Save offline maps in case there’s no signal.',
    ],
  },
]
if (pet) {
  tips.push({
    icon: pet.kind === 'cat' ? 'paw' : 'pup',
    title: `Bringing ${P}`,
    items: [
      '**Confirm the stay is pet-friendly** and ask about any pet fee.',
      `Pack ${P}’s bed, bowls, food and a favorite toy so it feels like home.`,
    ],
    note: 'best little travel buddy',
  })
}

const packingList = [
  ...(winter ? ['Warm boots', 'Layers', 'Gloves', 'Hat'] : ['Sunscreen', 'Sunglasses', 'Swimsuit', 'Sandals']),
  'Phone charger',
  'Snacks for the road',
  ...(pet ? [`${P}’s food & treats`, `${P}’s bed`, pet.kind === 'cat' ? 'Litter & tray' : 'Leash & poop bags'] : []),
]

const config = {
  title,
  subtitle,
  place,
  tripType,
  people: names.map((name) => (kids.includes(name) ? { name, kid: true } : { name })),
  pet,
  scene,
  palette,
  season,
  snow: winter,
  timezone,
  location,
  units,
  stay: { name: stayName, checkIn: { date: start, time: checkIn }, checkOut: { date: end, time: checkOut } },
  loveNote,
  days,
  tips,
  packingList,
  memories: {},
  gallery: {},
  unlisted: true,
}

const out = `/**
 * Your trip. This one file drives the whole site: the hero scene, colours, countdown,
 * itinerary, tips, packing list and link preview. Generated by \`yarn new-trip\`;
 * edit freely, your editor will autocomplete every option.
 *
 * Dates are "YYYY-MM-DD" and times are 24h "HH:MM", both in the trip's own \`timezone\`.
 * \`time\` on an itinerary item is just the label shown ("Morning", "3:00 PM");
 * \`start\` / \`end\` drive the automatic "Happening now / Up next" highlight.
 *
 * Optional extras: \`sunset\`, \`info\`, \`forecastFallback\`, \`copy\` (override any line of text),
 * and per-person \`skin\` / \`hair\` / \`hairStyle\` for the little illustrated people.
 * Preview other looks: add ?scene=beach&palette=coastal&season=summer to the URL.
 */
import { defineTrip } from './lib/types.ts'

export default defineTrip(${ts(config)})
`

if (existsSync(CONFIG)) copyFileSync(CONFIG, BACKUP)
writeFileSync(CONFIG, out)
console.log(`
${c.green('✓')} Wrote src/trip.config.ts${existsSync(BACKUP) ? c.dim(' (old one saved to .trip.config.backup.ts)') : ''}

Next:
  ${c.bold('yarn dev')}                 see it at http://localhost:5173
  edit ${c.bold('src/trip.config.ts')}   fill in the itinerary, tips and packing list
  ${c.bold('yarn memories')}            add photos from past trips (put them in memories-raw/ first)
  ${c.bold('yarn deploy')}              build + upload (see README)
`)
