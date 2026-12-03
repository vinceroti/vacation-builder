/**
 * The resolved trip, for components. Honours ?scene= / ?palette= / ?season= in the URL
 * so you can preview other looks without touching the config.
 */
import config from '../trip.config'
import { resolveTrip } from './resolve'
import { themeCss } from '../theme/vars'

const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null
const overrides = { scene: q?.get('scene'), palette: q?.get('palette'), season: q?.get('season') }

export const t = resolveTrip(config, overrides)
export const trip = t.config
export const days = t.days
export const pet = t.pet
export const copy = t.copy
export type { TripDay } from './resolve'

// Previewing a different look: swap the build-time theme for the requested one.
if (typeof document !== 'undefined' && (overrides.scene || overrides.palette || overrides.season)) {
  const el = document.getElementById('trip-theme')
  if (el) el.textContent = themeCss(t.sceneId, t.paletteId, t.season, t.tripType)
}
