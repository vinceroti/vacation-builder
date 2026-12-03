// Renders public/og-image.png (1200×630), the link-preview image, from the same SVG
// scene as the hero, lit at night, with the title set in DM Serif Display (as paths).
// Also writes public/favicon.svg in the trip's palette.
// Runs automatically as part of `yarn build`; `yarn og` to run it on its own.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import opentype from 'opentype.js'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))

// Load the TypeScript config + scene code through Vite (no separate TS toolchain needed).
const vite = await createServer({ root, configFile: false, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' })
const load = (p) => vite.ssrLoadModule(p)
const [{ default: config }, { resolveTrip }, { heroSvg, inlineVars, SCENE_W, SCENE_H }, { themeVars }, { getPalette }] =
  await Promise.all([
    load('/src/trip.config.ts'),
    load('/src/lib/resolve.ts'),
    load('/src/scene/index.ts'),
    load('/src/theme/vars.ts'),
    load('/src/theme/palettes.ts'),
  ])
await vite.close()

const t = resolveTrip(config)
const night = themeVars(t.sceneId, t.paletteId, t.season, true, t.tripType)
const pal = getPalette(t.paletteId, t.tripType)
const font = (f) => {
  const buf = readFileSync(`${root}node_modules/@fontsource/${f}`)
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
}
const serif = font('dm-serif-display/files/dm-serif-display-latin-400-normal.woff')
const sans = font('inter/files/inter-latin-500-normal.woff')

const W = 1200
const H = 630

/** Lay out glyphs by hand (with kerning, letter-spacing) to avoid opentype's GSUB engine. */
function layout(f, str, size, spacing = 0) {
  const scale = size / f.unitsPerEm
  const glyphs = [...str].map((ch) => f.charToGlyph(ch))
  const xs = []
  let x = 0
  glyphs.forEach((g, i) => {
    xs.push(x)
    x += g.advanceWidth * scale + spacing
    if (glyphs[i + 1]) x += f.getKerningValue(g, glyphs[i + 1]) * scale
  })
  return { glyphs, xs, width: x - spacing }
}

/** Serialize glyph commands ourselves; opentype.js 2.0's toPathData can print "NaN". */
const n = (v) => Math.round(v * 100) / 100
function toD(path) {
  return path.commands
    .map((c) => {
      if (c.type === 'M' || c.type === 'L') return `${c.type}${n(c.x)} ${n(c.y)}`
      if (c.type === 'Q') return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`
      if (c.type === 'C') return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`
      return 'Z'
    })
    .join('')
}

/** Centered text as an SVG path. */
function text(f, str, size, y, fillColor, extra = '', spacing = 0) {
  const { glyphs, xs, width } = layout(f, str, size, spacing)
  const x0 = (W - width) / 2
  const d = glyphs.map((g, i) => toD(g.getPath(x0 + xs[i], y, size))).join('')
  return `<path d="${d}" fill="${fillColor}" ${extra}/>`
}

// Scene scaled to cover 1200×630, anchored to the bottom (like the hero).
const scale = Math.max(W / SCENE_W, H / SCENE_H) * 1.02
const sx = (W - SCENE_W * scale) / 2
const sy = H - SCENE_H * scale
const scene = inlineVars(
  heroSvg({
    scene: t.sceneId,
    season: t.season,
    people: config.people,
    pet: t.pet ? { kind: t.pet.kind, fur: t.pet.fur, stripes: t.pet.stripes, sweater: t.pet.sweater } : null,
    tripType: t.tripType,
    staticSnow: t.snow,
  }),
  night,
)
  .replace(/^<svg[^>]*>/, '')
  .replace(/<\/svg>\s*$/, '')

// Shrink long titles to fit.
const fit = (f, str, size, max) => Math.min(size, (size * max) / layout(f, str, size).width)
const titleSize = fit(serif, config.title, 132, 1080)
const subSize = fit(serif, `${config.subtitle} · ${t.dates}`, 38, 1100)

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <g transform="translate(${sx} ${sy}) scale(${scale})">${scene}</g>
  <defs>
    <radialGradient id="scrim" cx=".5" cy=".3" r=".55">
      <stop offset="0" stop-color="${pal.night900}" stop-opacity=".75"/>
      <stop offset="1" stop-color="${pal.night900}" stop-opacity="0"/>
    </radialGradient>
    <filter id="glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#scrim)"/>
  ${text(sans, config.place.toUpperCase(), 17, 92, pal.glow200, '', 3)}
  ${text(serif, config.title, titleSize, 210, pal.glow, 'filter="url(#glow)" opacity=".35"')}
  ${text(serif, config.title, titleSize, 210, '#f7f7f4')}
  ${text(serif, `${config.subtitle} · ${t.dates}`, subSize, 268, '#f7f7f4')}
</svg>`

await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: false }).toFile(`${root}public/og-image.png`)
console.log('✓ public/og-image.png (1200×630)')

// Favicon: a little heart on the brand colour.
writeFileSync(
  `${root}public/favicon.svg`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="${pal.brand}"/>
  <path d="M32 50s-16-9.8-16-21.3A8.9 8.9 0 0 1 32 23.2a8.9 8.9 0 0 1 16 5.5C48 40.2 32 50 32 50z" fill="${pal.heart}" stroke="#f7f7f4" stroke-width="3.4" stroke-linejoin="round"/>
</svg>
`,
)
console.log('✓ public/favicon.svg')
