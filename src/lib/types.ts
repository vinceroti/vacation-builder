/**
 * Everything a trip can be configured with. `src/trip.config.ts` exports one of these
 * (via `defineTrip`, which only exists to give you autocomplete and type checking).
 *
 * Times are 24h "HH:MM" and dates are "YYYY-MM-DD", both in the trip's own `timezone`.
 */

export type SceneId = 'snowy-village' | 'mountain-cabin' | 'beach' | 'city' | 'countryside' | 'japan-alps'
export type PaletteId = 'christmas' | 'alpine' | 'coastal' | 'tuscan' | 'metro' | 'japan'

export type IconName =
  | 'cabin' | 'sunset' | 'lights' | 'carolers' | 'dinner' | 'coffee' | 'gingerbread' | 'sleigh'
  | 'krampus' | 'concert' | 'mug' | 'games' | 'suitcase' | 'car' | 'snowflake' | 'beer' | 'reindeer'
  | 'mistletoe' | 'mugs' | 'heart' | 'lookout' | 'pup' | 'paw' | 'calendar' | 'parking'
  | 'mountain' | 'info' | 'shuttle' | 'pin' | 'plane' | 'beach' | 'wine' | 'camera' | 'map'
  | 'hike' | 'swim' | 'museum' | 'shopping' | 'bike' | 'boat' | 'ticket' | 'spa' | 'icecream'
  | 'ski' | 'train' | 'ramen'

export interface Traveller {
  name: string
  /** 'light' | 'medium' | 'tan' | 'deep', or any CSS colour. */
  skin?: string
  /** Any CSS colour. */
  hair?: string
  hairStyle?: 'short' | 'long' | 'bun'
  /** Drawn smaller in the scene. */
  kid?: boolean
}

export type Tag = 'Book ahead' | 'Free'

export interface Alternative {
  icon: IconName
  title: string
  description: string
  tag?: Tag
  note?: string
}

export interface ItineraryItem {
  /** Shown big next to the item: "3:00 PM", "Morning", "Evening"… */
  time: string
  /** 24h "HH:MM". Drives the automatic "Happening now / Up next" highlight. */
  start: string
  /** Optional end time (defaults to start + 1 hour). */
  end?: string
  icon: IconName
  title: string
  description: string
  tag?: Tag
  /** Small print under the item. */
  note?: string
  /** A little handwritten note in the margin. */
  aside?: string
  /** "Or…" options shown under the item. */
  alternatives?: Alternative[]
}

export interface DayConfig {
  /** "YYYY-MM-DD" */
  date: string
  /** Short theme for the day, e.g. "Arrive & settle in". */
  theme: string
  items: ItineraryItem[]
}

export interface Pet {
  name: string
  kind: 'dog' | 'cat'
  /** Main fur colour. */
  fur?: string
  /** Brindle / tabby stripes. */
  stripes?: boolean
  /** A little sweater in the palette's accent colour. */
  sweater?: boolean
  /** "he" | "she" | "they": used in a couple of generated lines. */
  pronoun?: 'he' | 'she' | 'they'
}

export interface Tip {
  icon: IconName
  title: string
  /** Bullet points. Wrap words in **double asterisks** to bold them. */
  items: string[]
  /** Optional handwritten line at the bottom of the card. */
  note?: string
}

export interface PhotoCaption {
  caption?: string
  /** Small date/place line under a polaroid. */
  when?: string
  /** Day this photo belongs to ("YYYY-MM-DD"), for the gallery's day filter. */
  day?: string
  /** CSS object-position for the square polaroid crop, e.g. "50% 80%". */
  focus?: string
}

export interface TripConfig {
  /** The big word in the hero, e.g. "Lake Tahoe". */
  title: string
  /** Line under the title, e.g. "A Winter Cabin Weekend". */
  subtitle: string
  /** Place line for the link preview, e.g. "Lake Tahoe, California". */
  place: string
  /**
   * What kind of trip: sets the tone. `couple` gets hearts and romantic wording; `family` and
   * `friends` get stars and wording to match. Defaults to `family` if anyone is a kid,
   * `couple` for two people, otherwise `friends`.
   */
  tripType?: 'couple' | 'family' | 'friends'
  /** Who's going: one to six people. Skin/hair/kid only change the little illustrated figures. */
  people: Traveller[]
  pet?: Pet | null

  scene: SceneId
  palette: PaletteId
  /** Falling snow over the hero (with an on/off toggle). Defaults by scene. */
  snow?: boolean
  /** Winter = coats, beanies and cocoa; summer = tees and iced drinks. Defaults from the scene and dates. */
  season?: 'winter' | 'summer'

  /** IANA timezone of the destination, e.g. "America/Los_Angeles". */
  timezone: string
  /** For the live forecast (Open-Meteo, no key needed). Omit to hide the forecast. */
  location?: { lat: number; lon: number } | null
  units?: 'imperial' | 'metric'
  /** Shown if the forecast can't load, e.g. "Highs in the 40s; pack layers." */
  forecastFallback?: string

  stay: {
    name: string
    checkIn: { date: string; time: string }
    checkOut: { date: string; time: string }
  }
  /**
   * More than one place to sleep? List them all here and the Stay card shows each one.
   * `stay` above still sets the countdown (use the first night).
   */
  stays?: { name: string; from: string; to: string }[]
  /** e.g. "~4:45 PM". Omit to hide the sunset card. */
  sunset?: string
  /** Official info page, linked at the bottom of "Know before you go". */
  info?: { url: string; label: string }

  /** A sealed note in an envelope near the top (a love note, a welcome…). Omit or null to hide it. */
  loveNote?: { to: string; from: string; body: string } | null

  days: DayConfig[]
  tips: Tip[]
  packingList: string[]

  /** Captions for the "Memories of us" polaroid wall, keyed by filename (e.g. "01-first-date.webp"). */
  memories?: Record<string, PhotoCaption>
  /** Captions + day tags for the post-trip gallery, keyed by filename. */
  gallery?: Record<string, PhotoCaption>

  /** Keep the page out of search engines (recommended for personal trips). Default true. */
  unlisted?: boolean

  /** Optional text overrides. Every line has a sensible default. */
  copy?: Partial<Copy>
}

export interface Copy {
  /** Handwritten line above the title. */
  tagline: string
  /** Heading over the glance cards. */
  glanceTitle: string
  itineraryIntro: string
  packingTitle: string
  packedMessage: string
  memoriesTitle: string
  memoriesSubtitle: string
  /** "Love," / "Cheers," before the note's sign-off name. */
  noteSignoff: string
  galleryTitle: string
  footerLine: string
  footerSmall: string
  /** e.g. "Winter 2027", shown in the footer. */
  footerWhen: string
  sceneHint: string
  /** Under the countdown. `{n}` is the number of nights to go. */
  /** What the countdown counts to: "until check-in". */
  countdownTo: string
  sleepsMany: string
  sleepsOne: string
}

/** Identity helper: gives `src/trip.config.ts` full type checking and autocomplete. */
export function defineTrip(config: TripConfig): TripConfig {
  return config
}
