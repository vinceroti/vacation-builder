import type { Pt, Season } from './kit.ts'

/** What a scene draws. The composer (./index.ts) adds the sky, stars, sun, moon, lights and travellers. */
export interface SceneParts {
  defs?: string
  /** Far range (parallax: moves most). */
  far: string
  near: string
  /** Mid-ground band: tree line, water, shoreline… */
  ridge: string
  /** The buildings. Tapping here toggles party lights. Windows/bulbs are pushed into ctx. */
  village: string
  /** Drawn over the lights (trees in front of buildings). */
  villageFront?: string
  /** Foreground bank. The travellers are added on top. */
  front: string
  /** Where the travellers stand: [centre x, ground y]. */
  spot: Pt
  /** Footprints behind them. */
  trail?: boolean
  /** Drawn in front of the travellers (foreground trees, etc). */
  overlay?: string
  sun?: { x: number; y: number; r: number }
  moon?: Pt
}

export interface SceneCtx {
  season: Season
  /** Push string-light bulb positions here. */
  bulbs: Pt[]
  /** Push window shapes (<rect …/> or <path …/>) here; each becomes tappable. */
  windows: string[]
}

export interface SceneDef {
  id: string
  label: string
  /** Seasons this scene can be drawn in; the first is the default. */
  seasons: Season[]
  /** The little "psst… tap the ___" hint. */
  tapWhat: string
  /** Scene colours (sky, ground, trees, buildings…). Window light comes from the palette's glow. */
  colors(season: Season, dark: boolean): Record<string, string>
  render(ctx: SceneCtx): SceneParts
}
