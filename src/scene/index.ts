/**
 * The hero illustration, generated as an SVG string from a preset scene plus the
 * shared sky, sun/moon, stars, string lights and the travellers.
 *
 * Colours are CSS custom properties, so the same scene re-lights itself for dark mode.
 * scripts/og-image.mjs reuses it with the night colours inlined (see `inlineVars`).
 */
import { SCENE_H, SCENE_W, fill, party, r1, rng, stars, type Person, type PetLook, type Season, type TripType } from './kit.ts'
import type { SceneDef } from './types.ts'
import { snowyVillage } from './scenes/snowyVillage.ts'
import { mountainCabin } from './scenes/mountainCabin.ts'
import { beach } from './scenes/beach.ts'
import { city } from './scenes/city.ts'
import { countryside } from './scenes/countryside.ts'
import { japanAlps } from './scenes/japanAlps.ts'

export { SCENE_W, SCENE_H }
export type { Season, Person, PetLook, SceneDef, TripType }

export const scenes: Record<string, SceneDef> = {
  'snowy-village': snowyVillage,
  'mountain-cabin': mountainCabin,
  beach,
  city,
  countryside,
  'japan-alps': japanAlps,
}

export function getScene(id: string): SceneDef {
  return scenes[id] ?? snowyVillage
}

export interface HeroOptions {
  scene: string
  season: Season
  people: Person[]
  pet: PetLook | null
  tripType?: TripType
  /** Static flakes baked into the image (used for the OG image). */
  staticSnow?: boolean
}

export function heroSvg(o: HeroOptions): string {
  const def = getScene(o.scene)
  const bulbs: [number, number][] = []
  const windows: string[] = []
  const p = def.render({ season: o.season, bulbs, windows })
  const sun = p.sun ?? { x: 560, y: 330, r: 260 }
  const moon = p.moon ?? [1110, 140]

  const bulbDots = bulbs.map(([x, y]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="2.1"/>`).join('')
  const bulbGlow = bulbs.map(([x, y]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="5.5"/>`).join('')
  const windowSet = windows.map((w, i) => w.replace(/^<(\w+)/, `<$1 data-w="${i}"`)).join('')

  let flakes = ''
  if (o.staticSnow) {
    const rand = rng(7)
    for (let i = 0; i < 140; i++) {
      flakes += `<circle cx="${r1(rand() * SCENE_W)}" cy="${r1(rand() * SCENE_H)}" r="${r1(0.8 + rand() * 2.4)}" opacity="${r1(0.35 + rand() * 0.6)}"/>`
    }
    flakes = `<g ${fill('flake')}>${flakes}</g>`
  }

  const [mx, my] = moon
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE_W} ${SCENE_H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
<defs>
  <linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" style="stop-color:var(--sky-top)"/>
    <stop offset=".55" style="stop-color:var(--sky-mid)"/>
    <stop offset="1" style="stop-color:var(--sky-low)"/>
  </linearGradient>
  <radialGradient id="hs-sun" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ffffff" stop-opacity=".9"/>
    <stop offset=".4" stop-color="#eef3fa" stop-opacity=".45"/>
    <stop offset="1" stop-color="#eef3fa" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="hs-moon" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#f7f7f4" stop-opacity=".35"/>
    <stop offset="1" stop-color="#f7f7f4" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="hs-mist" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" style="stop-color:var(--sky-low)" stop-opacity="0"/>
    <stop offset="1" style="stop-color:var(--sky-low)" stop-opacity=".75"/>
  </linearGradient>
  <linearGradient id="hs-bank" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" style="stop-color:var(--ground-shade)"/>
    <stop offset=".35" style="stop-color:var(--ground)"/>
  </linearGradient>
  <filter id="hs-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5"/></filter>
  ${p.defs ?? ''}
</defs>
<rect width="${SCENE_W}" height="${SCENE_H}" fill="url(#hs-sky)"/>
<g id="h-sky">
  <g style="fill:#fff;opacity:var(--stars)">${stars(3)}</g>
  <g style="opacity:var(--moon)">
    <circle cx="${mx}" cy="${my}" r="110" fill="url(#hs-moon)"/>
    <circle cx="${mx}" cy="${my}" r="30" style="fill:#eef1f6"/>
    <circle cx="${mx + 11}" cy="${my - 7}" r="27" style="fill:var(--sky-top)"/>
  </g>
  <circle cx="${sun.x}" cy="${sun.y}" r="${sun.r}" fill="url(#hs-sun)" style="opacity:var(--sun)"/>
</g>
<g id="h-far">${p.far}</g>
<g id="h-near">${p.near}</g>
<g id="h-ridge">${p.ridge}</g>
<g id="h-village">
  ${p.village}
  <g class="hs-winglow" filter="url(#hs-blur)" style="fill:var(--window);opacity:var(--window-glow)">${windowSet}</g>
  <g class="hs-wins" ${fill('window')}>${windowSet}</g>
  <g id="h-bulb-glow" filter="url(#hs-blur)" style="fill:var(--window);opacity:calc(var(--window-glow) * .8)">${bulbGlow}</g>
  <g id="h-bulbs" style="fill:#fff4d4">${bulbDots}</g>
  ${p.villageFront ?? ''}
</g>
<g id="h-front">
  ${p.front}
  ${party(p.spot[0], p.spot[1], o.people, o.pet, o.season, p.trail ?? false, o.tripType)}
  ${p.overlay ?? ''}
</g>
${flakes}
</svg>`
}

/** Replace var(--x) / calc(var(--x) * n) with concrete values, for server-side rendering. */
export function inlineVars(svg: string, vars: Record<string, string>): string {
  return svg
    .replace(/calc\(var\(--([\w-]+)\) \* ([\d.]+)\)/g, (_, k: string, m: string) => String(Number(vars[k]) * Number(m)))
    .replace(/var\(--([\w-]+)\)/g, (_, k: string) => vars[k] ?? '#000')
}
