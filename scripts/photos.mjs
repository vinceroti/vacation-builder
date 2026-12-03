// Prepares photos for the site.
//
//   Trip gallery:      put originals in photos-raw/,   then `yarn photos`
//   Memories of us:    put originals in memories-raw/, then `yarn memories`
//
// Name files so they sort the way you want, e.g. 01-first-date.jpg, 02-paris.heic ...
// In memories-raw/, name photos of your pet pet-01-*.jpg, pet-02-*.jpg … to give them their own wall.
// Captions go in src/trip.config.ts (memories / gallery), keyed by the output filename (.webp).
// Both raw folders are git-ignored.
//
// For each photo it writes, to src/assets/<gallery|memories>/:
//   <name>.webp         max 2000px, auto-rotated, ALL metadata (incl. GPS/EXIF) stripped
//   thumbs/<name>.webp  max 900px, for the grid
// and records size + a tiny blur-up placeholder in src/data/gallery-meta.json.
// Images you drop straight into src/assets/gallery/ also get thumbs + meta.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, parse } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = fileURLToPath(new URL('..', import.meta.url))
const target = process.argv[2] === 'memories' ? 'memories' : 'gallery'
const RAW = join(root, target === 'memories' ? 'memories-raw' : 'photos-raw')
const OUT = join(root, `src/assets/${target}`)
const THUMBS = join(OUT, 'thumbs')
const META = join(root, `src/data/${target}-meta.json`)
const IMG = /\.(jpe?g|png|webp|avif|heic|heif|tiff?)$/i

mkdirSync(THUMBS, { recursive: true })
const meta = existsSync(META) ? JSON.parse(readFileSync(META, 'utf8')) : {}

const slug = (s) =>
  s.normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'photo'

async function finish(fullPath, name) {
  const img = sharp(fullPath)
  const { width, height } = await img.metadata()
  await sharp(fullPath)
    .resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 74 })
    .toFile(join(THUMBS, `${parse(name).name}.webp`))
  const tiny = await sharp(fullPath).resize(20).webp({ quality: 40 }).toBuffer()
  meta[name] = { w: width, h: height, blur: `data:image/webp;base64,${tiny.toString('base64')}` }
}

let count = 0
if (existsSync(RAW)) {
  for (const file of readdirSync(RAW).filter((f) => IMG.test(f)).sort()) {
    const name = `${slug(parse(file).name)}.webp`
    const out = join(OUT, name)
    // .rotate() bakes in EXIF orientation; sharp drops all metadata (GPS included) unless asked to keep it.
    await sharp(join(RAW, file))
      .rotate()
      .resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(out)
    await finish(out, name)
    count++
    console.log(`✓ ${file} → src/assets/${target}/${name}`)
  }
} else {
  console.log(`(no ${parse(RAW).base}/ folder; only indexing src/assets/${target}/)`)
}

// Index anything dropped straight into the gallery folder.
for (const file of readdirSync(OUT).filter((f) => IMG.test(f))) {
  if (!meta[file] || !existsSync(join(THUMBS, `${parse(file).name}.webp`))) {
    await finish(join(OUT, file), file)
    count++
    console.log(`✓ indexed ${file}`)
  }
}
// Forget photos that were removed.
for (const k of Object.keys(meta)) if (!existsSync(join(OUT, k))) delete meta[k]

writeFileSync(META, JSON.stringify(meta, null, 2) + '\n')
console.log(`\nDone: ${count} photo(s) processed. Add captions in src/data/${target}.ts, then deploy.`)
