/**
 * Builds every CSS custom property the site uses, from the trip's scene + palette.
 * The Vite plugin inlines the result into index.html (so the first paint is already
 * themed); the OG image script uses the same values with the night colours inlined.
 */
import { getScene, type Season } from '../scene/index.ts'
import { getPalette, type TripType } from './palettes.ts'

const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16)
  return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${a})`
}

export function themeVars(
  sceneId: string,
  paletteId: string,
  season: Season,
  dark: boolean,
  tripType: TripType = 'couple',
): Record<string, string> {
  const p = getPalette(paletteId, tripType)
  const brand = {
    brand: p.brand, 'brand-600': p.brand600, 'brand-300': p.brand300,
    heart: p.heart, 'heart-300': p.heart300,
    glow: p.glow, 'glow-200': p.glow200,
    'night-950': p.night950, 'night-900': p.night900, 'night-800': p.night800, 'night-700': p.night700,
  }
  const scene = getScene(sceneId).colors(season, dark)
  const shared = {
    window: p.glow,
    roof: dark ? p.brand : p.brand600,
  }
  const page = dark
    ? {
        page: p.night950, 'page-alt': p.night900,
        ink: '#eef0f4', 'ink-soft': '#b9c1d3',
        accent: p.heart, 'accent-ink': p.accentInkDark,
        line: 'rgb(255 255 255 / 0.12)',
        card: alpha(p.night800, 0.55), 'card-strong': alpha(p.night800, 0.8), 'card-border': 'rgb(255 255 255 / 0.12)',
        focus: p.glow,
        'window-glow': '1', flake: 'rgb(255 255 255 / 0.85)',
        stars: '1', moon: '1', sun: '0',
        scrim: alpha(p.night950, 0.8), 'scrim-soft': alpha(p.night950, 0.5),
        notepad: p.night800,
        'tint-1': alpha(p.night700, 0.55), 'tint-2': alpha(p.brand300, 0.06),
      }
    : {
        page: '#f5f7f9', 'page-alt': '#e9eef2',
        ink: p.ink, 'ink-soft': p.inkSoft,
        accent: p.heart, 'accent-ink': p.accentInk,
        line: alpha(p.brand, 0.14),
        card: 'rgb(255 255 255 / 0.72)', 'card-strong': 'rgb(255 255 255 / 0.9)', 'card-border': 'rgb(255 255 255 / 0.85)',
        focus: p.heart,
        'window-glow': '0.55', flake: 'rgb(255 255 255 / 0.95)',
        stars: '0', moon: '0', sun: '1',
        scrim: 'rgb(247 247 244 / 0.82)', 'scrim-soft': 'rgb(247 247 244 / 0.5)',
        notepad: '#fdfdfd',
        'tint-1': 'rgb(143 163 196 / 0.22)', 'tint-2': alpha(p.brand300, 0.14),
      }
  // The "psst… tap the ___" hint sits on the ground: dark ink on light ground, light ink on dark.
  const g = parseInt((scene.ground ?? '#ffffff').slice(1), 16)
  const lum = (0.299 * ((g >> 16) & 255) + 0.587 * ((g >> 8) & 255) + 0.114 * (g & 255)) / 255
  const hint = lum > 0.55 ? p.night900 : '#eef0f4'
  // Scene colours may override `roof`, `window-glow`, `flake`…
  return { ...brand, ...shared, ...page, hint, ...scene }
}

const block = (sel: string, vars: Record<string, string>, scheme: string) =>
  `${sel}{${Object.entries(vars).map(([k, v]) => `--${k}:${v};`).join('')}color-scheme:${scheme}}`

export function themeCss(sceneId: string, paletteId: string, season: Season, tripType: TripType = 'couple'): string {
  return (
    block(':root', themeVars(sceneId, paletteId, season, false, tripType), 'light') +
    block('.dark', themeVars(sceneId, paletteId, season, true, tripType), 'dark')
  )
}
