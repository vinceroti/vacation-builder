/**
 * Colour palettes. Each one fills the semantic tokens used across the site:
 *   brand: headings, buttons, footer      heart: accents, tags, the love-note seal
 *   glow:  window light, highlights       night: the dark-mode page
 * Page backgrounds stay neutral in every palette.
 */
export interface Palette {
  label: string
  brand: string
  brand600: string
  brand300: string
  heart: string
  heart300: string
  glow: string
  glow200: string
  night950: string
  night900: string
  night800: string
  night700: string
  /** Body text (light mode) and its softer variant. */
  ink: string
  inkSoft: string
  /** Accent text that passes contrast on the light page / dark page. */
  accentInk: string
  accentInkDark: string
  /** Keep this palette's own accent for every trip type (its red is part of the look). */
  fixedAccent?: boolean
}

export const palettes: Record<string, Palette> = {
  christmas: {
    label: 'Christmas (pine, cranberry, gold)',
    brand: '#1f3d2b', brand600: '#2c5a3f', brand300: '#8fb59c',
    heart: '#b3243b', heart300: '#f08a9a',
    glow: '#f2c66d', glow200: '#f8e2b0',
    night950: '#141b2d', night900: '#1a2238', night800: '#242e4a', night700: '#3d4a6b',
    ink: '#18261d', inkSoft: '#3f4f45', accentInk: '#9e1f34', accentInkDark: '#f5a6bb',
  },
  alpine: {
    label: 'Alpine (spruce, rust, amber)',
    brand: '#1d3b45', brand600: '#2f5d6b', brand300: '#8db8c2',
    heart: '#b8432f', heart300: '#f0a08e',
    glow: '#f0b955', glow200: '#f7dcaa',
    night950: '#111922', night900: '#16212e', night800: '#202e40', night700: '#3a4d66',
    ink: '#16232a', inkSoft: '#3e5059', accentInk: '#9a3624', accentInkDark: '#f6b3a3',
  },
  coastal: {
    label: 'Coastal (navy, coral, sunshine)',
    brand: '#1d3a5f', brand600: '#2d5a8a', brand300: '#93b7dc',
    heart: '#d9534f', heart300: '#f5a3a0',
    glow: '#f6c453', glow200: '#fbe3a6',
    night950: '#0e1828', night900: '#13213a', night800: '#1c3150', night700: '#36507a',
    ink: '#14243a', inkSoft: '#3d4d63', accentInk: '#b03632', accentInkDark: '#f7b0ad',
  },
  tuscan: {
    label: 'Tuscan (olive, terracotta, ochre)',
    brand: '#3d4a26', brand600: '#5a6b37', brand300: '#b4c290',
    heart: '#b5532f', heart300: '#eea585',
    glow: '#e8b548', glow200: '#f4dca0',
    night950: '#16161d', night900: '#1d1d27', night800: '#292935', night700: '#484757',
    ink: '#24261a', inkSoft: '#4d5040', accentInk: '#97401f', accentInkDark: '#f2b49a',
  },
  metro: {
    label: 'Metro (ink blue, rose, marigold)',
    brand: '#232a4d', brand600: '#3a4478', brand300: '#a3abd6',
    heart: '#c2366b', heart300: '#f29bbb',
    glow: '#f2b84b', glow200: '#f8dea3',
    night950: '#11121d', night900: '#171929', night800: '#21243a', night700: '#3d4160',
    ink: '#1b1d2e', inkSoft: '#45485e', accentInk: '#a52a5a', accentInkDark: '#f6a9c6',
  },
  japan: {
    label: 'Japan (indigo, vermilion, gold)',
    brand: '#22305a', brand600: '#34477f', brand300: '#9eb0d8',
    heart: '#c8372d', heart300: '#f19a8f',
    glow: '#f2b84b', glow200: '#f8dca3',
    night950: '#10141f', night900: '#161b2c', night800: '#20263c', night700: '#3b4462',
    ink: '#161b2e', inkSoft: '#414a63', accentInk: '#a92a22', accentInkDark: '#f6aaa0',
    fixedAccent: true,
  },
}

/**
 * The accent ("heart") colours shift with the kind of trip: couples keep the palette's own
 * rose/red; families get a sunny coral, friends a bright teal. Ink colours pass WCAG AA.
 */
export const tripAccents: Record<'family' | 'friends', Pick<Palette, 'heart' | 'heart300' | 'accentInk' | 'accentInkDark'>> = {
  family: { heart: '#e0682b', heart300: '#f7b088', accentInk: '#a8481a', accentInkDark: '#f8b892' },
  friends: { heart: '#14897f', heart300: '#86d6cd', accentInk: '#0d6a62', accentInkDark: '#7fdcd2' },
}

export type TripType = 'couple' | 'family' | 'friends'

export function getPalette(id: string, tripType: TripType = 'couple'): Palette {
  const base = palettes[id] ?? palettes.christmas
  return tripType === 'couple' || base.fixedAccent ? base : { ...base, ...tripAccents[tripType] }
}
