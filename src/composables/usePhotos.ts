import { trip } from '../lib/trip'
import { weekdayShort } from '../lib/time'
import galleryMeta from '../data/gallery-meta.json'
import memoriesMeta from '../data/memories-meta.json'

/**
 * Photos are auto-loaded from src/assets/gallery/ (trip photos) and
 * src/assets/memories/ (the "Memories of us" wall), sorted by filename.
 * `yarn photos` / `yarn memories` also write smaller thumbs to
 * <folder>/thumbs/ plus size + blur placeholder data to *-meta.json (optional).
 */
const galleryFull = import.meta.glob<string>('../assets/gallery/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  import: 'default',
})
const galleryThumbs = import.meta.glob<string>('../assets/gallery/thumbs/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  import: 'default',
})
const memoriesFull = import.meta.glob<string>('../assets/memories/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  import: 'default',
})
const memoriesThumbs = import.meta.glob<string>('../assets/memories/thumbs/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  import: 'default',
})

interface Meta {
  w: number
  h: number
  blur: string
}

export interface Photo {
  name: string
  src: string
  thumb: string
  w: number
  h: number
  blur?: string
  caption?: string
  when?: string
  focus?: string
  /** Day short name ("Fri") for the gallery filter. */
  day?: string
  alt: string
}

const base = (p: string) => p.split('/').pop() as string
const stem = (n: string) => n.replace(/\.[^.]+$/, '')

function collect(
  full: Record<string, string>,
  thumbs: Record<string, string>,
  meta: Record<string, Meta>,
  info: (name: string) => Partial<Photo>,
  altPrefix: string,
): Photo[] {
  const thumbByStem = new Map(Object.entries(thumbs).map(([p, url]) => [stem(base(p)), url]))
  return Object.entries(full)
    .map(([path, src]) => {
      const name = base(path)
      const m = meta[name]
      const extra = info(name)
      return {
        name,
        src,
        thumb: thumbByStem.get(stem(name)) ?? src,
        w: m?.w ?? 4,
        h: m?.h ?? 3,
        blur: m?.blur,
        ...extra,
        alt: extra.caption ?? `${altPrefix}: ${stem(name).replace(/^\d+[-_]?/, '').replace(/[-_]+/g, ' ')}`,
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
}

export const photos = collect(
  galleryFull,
  galleryThumbs,
  galleryMeta as Record<string, Meta>,
  (n) => {
    const g = trip.gallery?.[n]
    return { caption: g?.caption, when: g?.when, day: g?.day ? weekdayShort(g.day) : undefined }
  },
  `${trip.title} trip photo`,
)

export const memoryPhotos = collect(
  memoriesFull,
  memoriesThumbs,
  memoriesMeta as Record<string, Meta>,
  (n) => ({ ...trip.memories?.[n] }),
  'A memory of us',
)

/** The timeline wall, and the pet's own little wall (files named pet-*). */
export const usPhotos = memoryPhotos.filter((p) => !p.name.startsWith('pet-'))
export const petPhotos = memoryPhotos.filter((p) => p.name.startsWith('pet-'))
