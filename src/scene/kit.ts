/**
 * Shared drawing helpers for the hero scenes: seeded randomness, mountains, pines,
 * string lights, stars, and the little people + pet that stand in every scene.
 *
 * Everything returns SVG strings. Colours are CSS custom properties (`var(--x)`) so a
 * scene re-lights itself for dark mode; the OG image inlines them (see ./index.ts).
 * Dependency-free so it runs in the browser and in Node.
 */

export const SCENE_W = 1440
export const SCENE_H = 760

export type Pt = [number, number]
export type Season = 'winter' | 'summer'

export interface Person {
  name: string
  /** 'light' | 'medium' | 'tan' | 'deep', or any CSS colour. */
  skin?: string
  /** Hair colour (any CSS colour). */
  hair?: string
  hairStyle?: 'short' | 'long' | 'bun'
  /** Drawn smaller. */
  kid?: boolean
}

/** couple = hearts; family / friends = stars. */
export type TripType = 'couple' | 'family' | 'friends'

export interface PetLook {
  kind: 'dog' | 'cat'
  fur?: string
  stripes?: boolean
  sweater?: boolean
}

/** Seeded RNG so a scene is identical on every render. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const r1 = (n: number) => Math.round(n * 10) / 10
export const fill = (v: string) => `style="fill:var(--${v})"`
export const stroke = (v: string) => `style="stroke:var(--${v})"`
export const pts = (p: Pt[]) => p.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ')

/** Evenly spaced points along a (optionally sagging) line: for string-light bulbs. */
export function lightsAlong(a: Pt, b: Pt, gap = 11, sag = 0): Pt[] {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  const n = Math.max(2, Math.round(len / gap))
  const out: Pt[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(Math.PI * t) * sag])
  }
  return out
}

/** A drooping strand of lights between two posts: returns the wire path and pushes the bulbs. */
export function swag(a: Pt, b: Pt, bulbs: Pt[], sag = 22, gap = 12) {
  const mid: Pt = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + sag]
  bulbs.push(...lightsAlong(a, b, gap, sag).slice(1, -1))
  return `<path d="M${a[0]} ${a[1]}Q${mid[0]} ${mid[1] + sag} ${b[0]} ${b[1]}" fill="none" stroke-width="1" ${stroke('timber')} opacity=".7"/>`
}

/** A mountain range with optional jagged snow caps on the peaks. */
export function mountains(peaks: Pt[], base: number, colour: string, capDepth: number, seed: number) {
  const rand = rng(seed)
  const body = `<polygon points="${pts([[peaks[0][0], base], ...peaks, [peaks[peaks.length - 1][0], base]])}" ${fill(colour)}/>`
  if (capDepth <= 0) return body
  let caps = ''
  for (let i = 1; i < peaks.length - 1; i++) {
    const [px, py] = peaks[i]
    const [lx, ly] = peaks[i - 1]
    const [rx, ry] = peaks[i + 1]
    if (py >= ly || py >= ry) continue
    const fL = Math.min(capDepth / (ly - py), 0.6)
    const fR = Math.min(capDepth / (ry - py), 0.6)
    const L: Pt = [px + (lx - px) * fL, py + (ly - py) * fL]
    const R: Pt = [px + (rx - px) * fR, py + (ry - py) * fR]
    const jag: Pt[] = []
    const steps = 5
    for (let s = 1; s < steps; s++) {
      const t = s / steps
      const x = R[0] + (L[0] - R[0]) * t
      const y = R[1] + (L[1] - R[1]) * t + (s % 2 ? capDepth * 0.35 : -capDepth * 0.05) + rand() * 6
      jag.push([x, y])
    }
    caps += `<polygon points="${pts([[px, py], R, ...jag, L])}" ${fill('cap')}/>`
    const mid = jag[Math.floor(jag.length / 2)]
    caps += `<polygon points="${pts([[px, py], R, ...jag.slice(0, Math.floor(jag.length / 2) + 1), [px + (mid[0] - px) * 0.3, mid[1]]])}" ${fill('cap-shade')} opacity=".85"/>`
  }
  return body + caps
}

/** A dense band of little triangle pines along a ridge. Fill is inherited. */
export function pineRidge(seed: number, base: number, from: number, to: number, scale = 1) {
  const rand = rng(seed)
  let out = ''
  let x = from
  while (x < to) {
    const h = (16 + rand() * 30) * scale
    const w = h * (0.42 + rand() * 0.12)
    const b = base + Math.sin(x / 90) * 6 + rand() * 4
    out += `<polygon points="${pts([[x, b - h], [x - w / 2, b], [x + w / 2, b]])}"/>`
    x += (6 + rand() * 9) * scale
  }
  return out
}

/** A layered pine, snow-tipped in winter. */
export function pine(cx: number, base: number, h: number, seed: number, snowy = true) {
  const rand = rng(seed)
  const tiers = 5
  const w = h * 0.46
  let out = `<rect x="${r1(cx - h * 0.025)}" y="${r1(base - h * 0.1)}" width="${r1(h * 0.05)}" height="${r1(h * 0.12)}" ${fill('timber')}/>`
  for (let i = 0; i < tiers; i++) {
    const top = base - h + (i * h * 0.82) / tiers
    const th = h * 0.32
    const tw = (w * (i + 1.4)) / (tiers + 0.4) / 2
    const bottom = top + th
    const jitter = (rand() - 0.5) * tw * 0.15
    out += `<polygon points="${pts([
      [cx, top],
      [cx - tw + jitter, bottom],
      [cx - tw * 0.5, bottom - th * 0.08],
      [cx, bottom + th * 0.02],
      [cx + tw * 0.5, bottom - th * 0.08],
      [cx + tw - jitter, bottom],
    ])}" ${fill(i % 2 ? 'tree-2' : 'tree')}/>`
    if (snowy) {
      out += `<polygon points="${pts([
        [cx, top],
        [cx - tw * 0.62, top + th * 0.62],
        [cx - tw * 0.38, top + th * 0.5],
        [cx - tw * 0.08, top + th * 0.62],
        [cx + tw * 0.22, top + th * 0.46],
        [cx + tw * 0.48, top + th * 0.56],
      ])}" ${fill('ground')}/>`
    }
  }
  return out
}

/** A tall, slim cypress (Tuscany, Provence…). */
export function cypress(cx: number, base: number, h: number) {
  const w = h * 0.15
  return (
    `<path d="M${cx} ${base - h}C${cx + w * 0.9} ${base - h * 0.7} ${cx + w * 1.1} ${base - h * 0.25} ${cx + w * 0.55} ${base}H${cx - w * 0.55}C${cx - w * 1.1} ${base - h * 0.25} ${cx - w * 0.9} ${base - h * 0.7} ${cx} ${base - h}Z" ${fill('tree')}/>` +
    `<path d="M${cx} ${base - h}C${cx + w * 0.9} ${base - h * 0.7} ${cx + w * 1.1} ${base - h * 0.25} ${cx + w * 0.55} ${base}H${cx}Z" ${fill('tree-2')} opacity=".55"/>`
  )
}

/** A round, leafy tree. */
export function roundTree(cx: number, base: number, h: number, seed: number) {
  const rand = rng(seed)
  const r = h * 0.34
  let out = `<rect x="${r1(cx - h * 0.03)}" y="${r1(base - h * 0.42)}" width="${r1(h * 0.06)}" height="${r1(h * 0.42)}" ${fill('timber')}/>`
  const blobs: [number, number, number][] = [
    [0, -h + r, r],
    [-r * 0.7, -h + r * 1.5, r * 0.8],
    [r * 0.7, -h + r * 1.5, r * 0.8],
  ]
  for (const [dx, dy, rr] of blobs) {
    out += `<circle cx="${r1(cx + dx)}" cy="${r1(base + dy)}" r="${r1(rr * (0.95 + rand() * 0.1))}" ${fill('tree')}/>`
  }
  out += `<circle cx="${r1(cx + r * 0.35)}" cy="${r1(base - h + r * 1.2)}" r="${r1(r * 0.55)}" ${fill('tree-2')} opacity=".6"/>`
  return out
}

/** A palm tree with a leaning trunk. */
export function palm(x: number, base: number, h: number, lean: number) {
  const tx = x + lean
  const ty = base - h
  let out = `<path d="M${x - 5} ${base}C${x - 4} ${base - h * 0.5} ${tx - 6} ${ty + h * 0.2} ${tx - 2} ${ty}h5C${tx} ${ty + h * 0.2} ${x + 5} ${base - h * 0.5} ${x + 6} ${base}Z" ${fill('timber')}/>`
  for (let i = 1; i < 7; i++) {
    const t = i / 7
    const px = x + (tx - x) * (1 - t) * (1 - t) + lean * 0.1
    const py = base - h * t
    out += `<path d="M${r1(px - 5)} ${r1(py)}l10 -2" stroke-width="1.4" ${stroke('tree-2')} opacity=".5"/>`
  }
  const fronds: [number, number][] = [
    [-70, 18], [-48, 34], [-16, 40], [22, 38], [56, 28], [76, 10], [-36, -10], [40, -12],
  ]
  for (const [dx, dy] of fronds) {
    const ex = tx + dx
    const ey = ty + dy
    const cx1 = tx + dx * 0.5
    const cy1 = ty + Math.min(dy, 0) - 24
    out += `<path d="M${tx} ${ty - 2}Q${r1(cx1)} ${r1(cy1)} ${r1(ex)} ${r1(ey)}Q${r1(cx1 + dx * 0.08)} ${r1(cy1 + 26)} ${tx} ${ty + 6}Z" ${fill(dx % 4 ? 'tree' : 'tree-2')}/>`
  }
  out += `<circle cx="${tx - 4}" cy="${ty + 6}" r="4" ${fill('timber')}/><circle cx="${tx + 4}" cy="${ty + 7}" r="4" ${fill('timber')}/>`
  return out
}

/** A jittery column of short strokes: the sun or moon reflected on water. */
export function shimmer(x: number, y0: number, rows: number, w0: number, step: number, seed: number) {
  const rand = rng(seed)
  let d = ''
  for (let i = 0; i < rows; i++) {
    const w = w0 * (1 - (i / rows) * 0.6) * (0.5 + rand() * 0.7)
    const dx = (rand() - 0.5) * w0 * 0.5
    d += `M${r1(x - w / 2 + dx)} ${r1(y0 + i * step)}h${r1(w)}`
  }
  return `<path d="${d}"/>`
}

export function stars(seed: number, maxY = 380) {
  const rand = rng(seed)
  let out = ''
  for (let i = 0; i < 90; i++) {
    const x = rand() * SCENE_W
    const y = rand() * maxY
    const r = rand() < 0.12 ? 1.6 : 0.6 + rand() * 0.7
    out += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" opacity="${r1(0.4 + rand() * 0.6)}"/>`
  }
  return out
}

/* ------------------------------------------------------------------ */
/* People                                                              */
/* ------------------------------------------------------------------ */

const SKIN: Record<string, string> = { light: '#f2cfb0', medium: '#e0ac85', tan: '#c68a5e', deep: '#8d5a3b' }
const skinOf = (s?: string) => (s ? (SKIN[s] ?? s) : SKIN.light)

interface FigureLook {
  season: Season
  skin: string
  hair: string
  hairStyle: 'short' | 'long' | 'bun'
  main: string
  scarf: string
  hat: string
  pom: string
  lean: number
  side: 1 | -1
  scale: number
}

/** One little person: winter = puffy coat, scarf, beanie and a mug; summer = tee, shorts and an iced drink. */
function figure(fx: number, fy: number, o: FigureLook) {
  const cheek = '#f08a9a'
  const dark = '#2b2a33'
  const sc = o.scale === 1 ? '' : ` translate(${fx} ${fy}) scale(${o.scale}) translate(${-fx} ${-fy})`
  let g = `<g transform="rotate(${o.lean} ${fx} ${fy})${sc}">`

  // long hair falls behind the shoulders
  if (o.hairStyle === 'long') {
    g += `<path d="M${fx - 9} ${fy - 47}c-2 6-2 12 0 17h6l-1-14zM${fx + 9} ${fy - 47}c2 6 2 12 0 17h-6l1-14z" fill="${o.hair}"/>`
  }

  if (o.season === 'winter') {
    g += `<rect x="${fx - 6}" y="${fy - 11}" width="5" height="10" rx="2" fill="${dark}"/>`
    g += `<rect x="${fx + 1}" y="${fy - 11}" width="5" height="10" rx="2" fill="${dark}"/>`
    g += `<path d="M${fx - 8} ${fy}h7v-3h-5a2 2 0 0 0-2 2zM${fx} ${fy}h7.5a1.5 1.5 0 0 0-1.5-3H${fx}z" fill="#5a3f2c"/>`
    g += `<path d="M${fx - 11} ${fy - 9}c-1-9 0-19 3-24 2-3 5-4 8-4s6 1 8 4c3 5 4 15 3 24z" style="fill:${o.main}"/>`
    g += `<path d="M${fx - 10} ${fy - 20}h20M${fx - 10.5} ${fy - 14}h21" stroke="rgba(0,0,0,.15)" stroke-width="1.2"/>`
    g += `<path d="M${fx} ${fy - 35}v26" stroke="rgba(0,0,0,.18)" stroke-width="1"/>`
    g += `<path d="M${fx - 8} ${fy - 36}q8 4 16 0l-.5 4q-7.5 3.5-15 0z" style="fill:${o.scarf}"/>`
    g += `<path d="M${fx + 3 * o.side} ${fy - 33}l${-1 * o.side} 11 4 .5 1-11z" style="fill:${o.scarf}"/>`
  } else {
    // legs, sandals
    g += `<rect x="${fx - 5.5}" y="${fy - 13}" width="4.4" height="12" rx="2" fill="${o.skin}"/>`
    g += `<rect x="${fx + 1.1}" y="${fy - 13}" width="4.4" height="12" rx="2" fill="${o.skin}"/>`
    g += `<path d="M${fx - 7.5} ${fy}h6.5v-1.6h-5.5a1 1 0 0 0-1 1.6zM${fx + 0.5} ${fy}h7a1 1 0 0 0-1-1.6h-6z" fill="#5a3f2c"/>`
    // shorts
    g += `<path d="M${fx - 8} ${fy - 21}h16l.8 9.5h-7.2l-1.6-4-1.6 4H${fx - 8.8}z" fill="#3d4a6b"/>`
    // tee
    g += `<path d="M${fx - 9} ${fy - 20}c-.6-6 0-11 2-14l-4 3-2.4-4.4 6-4.6h14.8l6 4.6-2.4 4.4-4-3c2 3 2.6 8 2 14z" style="fill:${o.main}"/>`
    g += `<path d="M${fx - 4} ${fy - 38}q4 3 8 0" stroke="rgba(0,0,0,.18)" stroke-width="1" fill="none"/>`
    // arms
    g += `<path d="M${fx - 12.5} ${fy - 33.5}l-1.6 8M${fx + 12.5} ${fy - 33.5}l1.6 8" stroke="${o.skin}" stroke-width="3.6" stroke-linecap="round"/>`
  }

  // head
  g += `<circle cx="${fx}" cy="${fy - 44}" r="8.2" fill="${o.skin}"/>`
  g += `<circle cx="${fx - 4.6}" cy="${fy - 41.5}" r="1.9" fill="${cheek}" opacity=".75"/>`
  g += `<circle cx="${fx + 4.6}" cy="${fy - 41.5}" r="1.9" fill="${cheek}" opacity=".75"/>`
  g += `<path d="M${fx - 3.6} ${fy - 44.5}q1 -1.2 2 0M${fx + 1.6} ${fy - 44.5}q1 -1.2 2 0" stroke="${dark}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`
  g += `<path d="M${fx - 1.6} ${fy - 40.6}q1.6 1.4 3.2 0" stroke="${dark}" stroke-width="1" fill="none" stroke-linecap="round"/>`

  if (o.season === 'winter') {
    if (o.hairStyle === 'long') {
      g += `<path d="M${fx - 8.8} ${fy - 46}c-.5 3 0 6 1.6 8.4l1-7.4zM${fx + 8.8} ${fy - 46}c.5 3 0 6-1.6 8.4l-1-7.4z" fill="${o.hair}"/>`
    }
    g += `<path d="M${fx - 9} ${fy - 45}c0-7 4-11 9-11s9 4 9 11z" style="fill:${o.hat}"/>`
    g += `<rect x="${fx - 9.5}" y="${fy - 47.5}" width="19" height="4" rx="2" style="fill:${o.hat}" stroke="rgba(0,0,0,.12)" stroke-width=".8"/>`
    g += `<circle cx="${fx}" cy="${fy - 57}" r="3.4" style="fill:${o.pom}"/>`
    // mug, steaming
    const mx = fx + 7 * o.side
    g += `<rect x="${mx - 4}" y="${fy - 26}" width="8" height="8.5" rx="1.6" fill="#f7f7f4" stroke="rgba(0,0,0,.2)" stroke-width=".8"/>`
    g += `<path d="M${mx + 4 * o.side} ${fy - 24}a2.4 2.4 0 0 ${o.side > 0 ? 1 : 0} 0 4.6" stroke="#f7f7f4" stroke-width="1.6" fill="none"/>`
    g += `<rect x="${mx - 4}" y="${fy - 23.5}" width="8" height="2" style="fill:var(--heart)" opacity=".8"/>`
    g += `<circle cx="${mx - 3.5 * o.side}" cy="${fy - 21}" r="2.6" style="fill:${o.main}" stroke="rgba(0,0,0,.15)" stroke-width=".6"/>`
    g += `<path class="hs-steam" d="M${mx - 1.5} ${fy - 29}c-1.5-2 1.5-3 0-5.5M${mx + 1.5} ${fy - 29.5}c-1.5-2 1.5-3 0-5" stroke="#fff" stroke-opacity=".75" stroke-width="1" fill="none" stroke-linecap="round"/>`
  } else {
    // hair on top
    g += `<path d="M${fx - 8.6} ${fy - 44.5}c-.4-6.4 3.6-10.4 8.6-10.4s9 4 8.6 10.4c-2.4-2.8-5.2-4.4-8.6-4.4s-6.2 1.6-8.6 4.4z" fill="${o.hair}"/>`
    if (o.hairStyle === 'bun') g += `<circle cx="${fx}" cy="${fy - 55.5}" r="3.6" fill="${o.hair}"/>`
    // iced drink with a straw
    const mx = fx + 13 * o.side
    g += `<path d="M${mx - 3.4} ${fy - 29}h6.8l-.9 9.6h-5z" fill="#ffffff" fill-opacity=".85" stroke="rgba(0,0,0,.2)" stroke-width=".7"/>`
    g += `<path d="M${mx - 3.1} ${fy - 25.5}h6.2l-.6 5.9h-5z" style="fill:var(--glow)"/>`
    g += `<path d="M${mx + 0.6} ${fy - 29}l1.8-5.4" style="stroke:var(--heart)" stroke-width="1.2" stroke-linecap="round"/>`
  }
  g += '</g>'
  return g
}

/** A little dog or cat, tail going. Click target: #h-pup. */
export function pet(px: number, fy: number, look: PetLook) {
  const fur = look.fur ?? (look.kind === 'cat' ? '#e0a25e' : '#8a5c34')
  const dark = '#2a1a10'
  let g = `<g id="h-pup">`
  g += `<ellipse cx="${px}" cy="${fy + 0.5}" rx="11" ry="2.2" fill="#1a2238" opacity=".14"/>`
  if (look.kind === 'cat') {
    g += `<path class="hs-tail" d="M${px - 8} ${fy - 8}q-7 -3 -6 -12q1 -3.5 3.4 -2.2" stroke="${fur}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
  } else {
    g += `<path class="hs-tail" d="M${px - 8} ${fy - 9}q-6 -2 -5 -9" stroke="${fur}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
  }
  g += `<path d="M${px - 6} ${fy - 6}v6M${px - 2.5} ${fy - 6}v6M${px + 3} ${fy - 6}v6M${px + 6} ${fy - 6}v6" stroke="${fur}" stroke-width="2.2" stroke-linecap="round"/>`
  g += `<ellipse cx="${px}" cy="${fy - 9}" rx="9.5" ry="5.6" fill="${fur}"/>`
  if (look.stripes) {
    g += `<path d="M${px - 6} ${fy - 13}l1.5 6M${px - 3} ${fy - 14}l1 7M${px} ${fy - 14}l.8 6M${px + 3} ${fy - 13.5}l.6 5" stroke="${dark}" stroke-width="1.1" opacity=".55" stroke-linecap="round"/>`
  }
  if (look.sweater) {
    g += `<path d="M${px - 3} ${fy - 14.2}a9.5 5.6 0 0 1 9.6 3.2l-.2 5.6a9.5 5.6 0 0 1-9.4 1.8z" style="fill:var(--heart)"/>`
    g += `<path d="M${px - 2.6} ${fy - 11}c3 .4 6.5.2 9.2-.5" stroke="#f7f7f4" stroke-width="1.1" fill="none"/>`
  }
  const hx = px + 9
  const hy = fy - 17
  if (look.kind === 'cat') {
    g += `<path d="M${hx - 5.6} ${hy - 1.5}l-.6 -7.6 5 3.6zM${hx + 5.6} ${hy - 1.5}l.6 -7.6 -5 3.6z" fill="${fur}"/>`
    g += `<path d="M${hx - 4.8} ${hy - 3}l-.3 -3.8 2.4 1.8zM${hx + 4.8} ${hy - 3}l.3 -3.8 -2.4 1.8z" fill="#f08a9a" opacity=".75"/>`
    g += `<circle cx="${hx}" cy="${hy}" r="6" fill="${fur}"/>`
    if (look.stripes) g += `<path d="M${hx - 2} ${hy - 5.6}v2.4M${hx} ${hy - 6}v2.8M${hx + 2} ${hy - 5.6}v2.4" stroke="${dark}" stroke-width=".8" opacity=".5"/>`
    g += `<ellipse cx="${hx - 2.4}" cy="${hy - 0.4}" rx="1.1" ry="1.4" fill="#1f1a1a"/><ellipse cx="${hx + 2.4}" cy="${hy - 0.4}" rx="1.1" ry="1.4" fill="#1f1a1a"/>`
    g += `<circle cx="${hx - 2}" cy="${hy - 0.9}" r=".4" fill="#fff"/><circle cx="${hx + 2.8}" cy="${hy - 0.9}" r=".4" fill="#fff"/>`
    g += `<path d="M${hx - 0.8} ${hy + 1.6}h1.6l-.8 .9z" fill="#f08a9a"/>`
    g += `<path d="M${hx - 3} ${hy + 2}l-5 -.8M${hx - 3} ${hy + 2.8}l-5 .8M${hx + 3} ${hy + 2}l5 -.8M${hx + 3} ${hy + 2.8}l5 .8" stroke="#fff" stroke-opacity=".7" stroke-width=".5"/>`
  } else {
    g += `<path d="M${hx - 5} ${hy - 3}l-3.5 -9 7 5zM${hx + 5} ${hy - 3}l3.5 -9 -7 5z" fill="${fur}"/>`
    g += `<path d="M${hx - 5.4} ${hy - 4.5}l-1.6 -4.5 3 2.2zM${hx + 5.4} ${hy - 4.5}l1.6 -4.5 -3 2.2z" fill="#f08a9a" opacity=".7"/>`
    g += `<circle cx="${hx}" cy="${hy}" r="6.2" fill="${fur}"/>`
    g += `<ellipse cx="${hx + 0.4}" cy="${hy + 2.6}" rx="3.3" ry="2.4" fill="#3a2a20" opacity=".8"/>`
    g += `<circle cx="${hx - 2.4}" cy="${hy - 0.6}" r="1.25" fill="#1f1a1a"/><circle cx="${hx + 2.6}" cy="${hy - 0.6}" r="1.25" fill="#1f1a1a"/>`
    g += `<circle cx="${hx - 2}" cy="${hy - 1}" r=".4" fill="#fff"/><circle cx="${hx + 3}" cy="${hy - 1}" r=".4" fill="#fff"/>`
    g += `<circle cx="${hx + 0.4}" cy="${hy + 1.8}" r=".95" fill="#1f1a1a"/>`
    g += `<path d="M${hx + 0.4} ${hy + 4}v.6" stroke="#f08a9a" stroke-width="1.2" stroke-linecap="round"/>`
  }
  g += '</g>'
  return g
}

const MAIN = ['var(--heart)', 'var(--brand-600)', 'var(--glow)', 'var(--night-700)']
const SCARF = ['var(--glow)', 'var(--heart)', 'var(--brand-300)', 'var(--heart-300)']
const HAT = ['#f7f7f4', 'var(--heart)', 'var(--glow)', 'var(--brand-300)']
const POM = ['var(--heart)', '#f7f7f4', 'var(--heart)', '#f7f7f4']

/** Hidden confetti that bursts out when the group is tapped (friends trips). */
function confetti(cx: number, cy: number) {
  const colours = ['heart', 'glow', 'brand-300', 'heart-300']
  const rand = rng(11)
  let g = '<g class="hs-confetti">'
  for (let i = 0; i < 18; i++) {
    const a = -Math.PI / 2 + (rand() - 0.5) * 2.4
    const d = 30 + rand() * 34
    const dx = r1(Math.cos(a) * d)
    const dy = r1(Math.sin(a) * d)
    const rot = Math.round(rand() * 540 - 270)
    const shape =
      i % 3 === 0
        ? `<circle cx="${cx}" cy="${cy}" r="2"`
        : `<rect x="${cx - 1.5}" y="${cy - 3}" width="3" height="6" rx=".6"`
    g += `${shape} opacity="0" style="fill:var(--${colours[i % colours.length]});--dx:${dx}px;--dy:${dy}px;--rot:${rot}deg;animation-delay:${r1(rand() * 0.08)}s"/>`
  }
  return g + '</g>'
}

const HEART = (cx: number, y: number) =>
  `M${cx} ${y}c-3-2.2-6-4.6-6-7.6 0-2.2 2.6-3.6 4.4-2.2.7.5 1.2 1.1 1.6 1.8.4-.7.9-1.3 1.6-1.8 1.8-1.4 4.4 0 4.4 2.2 0 3-3 5.4-6 7.6z`
const STAR = (cx: number, y: number) =>
  `M${cx} ${y - 13}l2.1 4.6 5 .5-3.8 3.4 1.1 4.9-4.4-2.6-4.4 2.6 1.1-4.9-3.8-3.4 5-.5z`

/**
 * The travellers (1–6) side by side, plus the pet. Click target: #h-couple.
 * `trail` draws footprints in the snow/sand behind them. Couples get a floating heart; others a star.
 */
export function party(
  cx: number,
  fy: number,
  people: Person[],
  petLook: PetLook | null,
  season: Season,
  trail = true,
  type: TripType = 'couple',
) {
  const group = (people.length ? people : [{ name: '' }]).slice(0, 6)
  const n = group.length
  const widths = group.map((p) => (p.kid ? 17 : 23))
  const span = widths.slice(1).reduce((a, w, i) => a + (w + widths[i]) / 2, 0)
  const xs: number[] = []
  let acc = cx - span / 2
  group.forEach((_, i) => {
    if (i > 0) acc += (widths[i] + widths[i - 1]) / 2
    xs.push(acc)
  })
  const x0 = xs[0]
  let out = '<g id="h-couple">'
  if (trail) {
    for (let i = 0; i < 6; i++) {
      const x = x0 - 35 - i * 15
      const y = fy - 6 - i * 2.2 + (i % 2 ? 3 : 0)
      out += `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="1.5" ${fill('ground-shade')} opacity=".8"/>`
      out += `<ellipse cx="${x + 6}" cy="${y + 4}" rx="3.2" ry="1.5" ${fill('ground-shade')} opacity=".8"/>`
    }
  }
  out += `<ellipse cx="${cx}" cy="${fy + 1}" rx="${18 + span / 2}" ry="4" fill="#1a2238" opacity=".15"/>`
  for (let i = 0; i < n; i++) {
    const p = group[i]
    const x = xs[i]
    const rel = n === 1 ? 0 : i / (n - 1) - 0.5
    if (p.kid) out += '<g class="hs-kid">'
    out += figure(x, fy, {
      season,
      skin: skinOf(p.skin),
      hair: p.hair ?? '#3b2a20',
      hairStyle: p.hairStyle ?? (i % 2 ? 'short' : 'long'),
      main: MAIN[i % 4],
      scarf: SCARF[i % 4],
      hat: HAT[i % 4],
      pom: POM[i % 4],
      lean: n === 1 ? 0 : -rel * 10,
      side: rel <= 0 ? 1 : -1,
      scale: p.kid ? 0.72 : 1,
    })
    if (p.kid) out += '</g>'
  }
  const right = xs[n - 1]
  if (petLook) {
    out += pet(right + 29, fy, petLook)
    if (trail) {
      for (let i = 0; i < 4; i++) {
        out += `<circle cx="${right + 7 - i * 13}" cy="${fy + 3 - i * 1.5}" r="1.3" ${fill('ground-shade')}/>`
      }
    }
  }
  if (n >= 2) {
    out +=
      type === 'couple'
        ? `<path class="hs-heart" d="${HEART(cx, fy - 64)}" ${fill('heart')}/>`
        : `<path class="hs-heart" d="${STAR(cx, fy - 64)}" ${fill('glow')}/>`
  }
  if (type === 'friends') out += confetti(cx, fy - 58)
  out += '</g>'
  return out
}
