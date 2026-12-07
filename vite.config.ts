import { defineConfig, loadEnv, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import config from './src/trip.config.ts'
import { resolveTrip } from './src/lib/resolve.ts'
import { themeCss } from './src/theme/vars.ts'
import { getPalette } from './src/theme/palettes.ts'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Bakes the trip config into index.html: title, description, link-preview tags,
 * noindex (if unlisted), theme colours and the static first-paint hero. So the
 * page is themed and titled before any JavaScript runs.
 *
 * SITE_URL (e.g. https://trip.example.com) makes og:image absolute, which link
 * previews (iMessage, WhatsApp, Slack…) need.
 */
function trip(siteUrl: string | undefined): Plugin {
  return {
    name: 'trip-config',
    transformIndexHtml(html) {
      const t = resolveTrip(config)
      const p = getPalette(t.paletteId)
      const base = siteUrl?.replace(/\/$/, '')
      const img = base ? `${base}/og-image.png` : '/og-image.png'
      const title = `${config.title} · ${config.subtitle} · ${t.dates}`
      const description = `Itinerary, practical info and photos: ${config.subtitle.toLowerCase()} in ${config.place}, ${t.dates}.`
      const head = [
        t.unlisted
          ? `<!-- Unlisted: a personal page. Keep it out of search results and image search. -->\n    <meta name="robots" content="noindex, nofollow, noimageindex, noarchive" />`
          : '',
        `<title>${esc(title)}</title>`,
        `<meta name="description" content="${esc(description)}" />`,
        `<meta name="theme-color" content="${p.brand}" media="(prefers-color-scheme: light)" />`,
        `<meta name="theme-color" content="${p.night900}" media="(prefers-color-scheme: dark)" />`,
        base ? `<meta property="og:url" content="${base}/" />` : '',
        `<meta property="og:type" content="website" />`,
        `<meta property="og:title" content="${esc(`${config.title} · ${config.subtitle}`)}" />`,
        `<meta property="og:description" content="${esc(`${t.dates} · ${t.everyoneLine} in ${config.place}`)}" />`,
        `<meta property="og:image" content="${img}" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta property="og:image:alt" content="${esc(`An illustrated ${t.scene.label.toLowerCase()} at night, strung with lights.`)}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<style id="trip-theme">${themeCss(t.sceneId, t.paletteId, t.season, t.tripType)}</style>`,
      ]
        .filter(Boolean)
        .join('\n    ')
      return html
        .replace('<!--trip:head-->', head)
        .replace('%TRIP_TAGLINE%', esc(t.copy.tagline))
        .replace('%TRIP_TITLE%', esc(config.title))
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    base: '/',
    plugins: [vue(), tailwindcss(), trip(env.SITE_URL)],
    build: { outDir: 'dist', assetsInlineLimit: 2048 },
  }
})
