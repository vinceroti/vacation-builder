import { fill, lightsAlong, r1, rng, roundTree, stroke, swag, type Pt } from '../kit.ts'
import type { SceneDef } from '../types.ts'

/** An old-town street: a skyline behind, a row of townhouses with cafés and awnings, strung with lights. */

const BASE = 676

function skyline(seed: number, base: number, minH: number, maxH: number, colour: string, dots: number) {
  const rand = rng(seed)
  let out = ''
  let lit = ''
  let x = -20
  while (x < 1460) {
    const w = 34 + rand() * 46
    const h = minH + rand() * (maxH - minH)
    const top = base - h
    out += `<rect x="${r1(x)}" y="${r1(top)}" width="${r1(w)}" height="${r1(h + 2)}"/>`
    if (rand() < 0.22) out += `<path d="M${r1(x + w / 2)} ${r1(top - 26)}l${r1(w * 0.22)} 26h${r1(-w * 0.44)}z"/>`
    else if (rand() < 0.15) out += `<path d="M${r1(x + 4)} ${r1(top)}a${r1(w / 2 - 4)} ${r1(w / 2 - 4)} 0 0 1 ${r1(w - 8)} 0z"/>`
    for (let i = 0; i < dots; i++) {
      if (rand() < 0.5) continue
      lit += `<rect x="${r1(x + 5 + rand() * (w - 12))}" y="${r1(top + 8 + rand() * (h - 20))}" width="3" height="4"/>`
    }
    x += w + 4 + rand() * 10
  }
  return `<g ${fill(colour)}>${out}</g><g style="fill:var(--window);opacity:calc(var(--window-glow) * .7)">${lit}</g>`
}

interface Building {
  x: number
  w: number
  h: number
  tone: 'house' | 'house-2'
  top: 'flat' | 'gable' | 'step'
  shop?: 'awning' | 'cafe'
}

function townhouse(b: Building, winter: boolean, bulbs: Pt[], windows: string[]) {
  const { x, w, h, tone } = b
  const top = BASE - h
  let out = `<rect x="${x}" y="${top}" width="${w}" height="${h}" ${fill(tone)}/>`
  // roofline
  if (b.top === 'gable') {
    out += `<path d="M${x} ${top + 1}L${x + w / 2} ${top - 34}L${x + w} ${top + 1}Z" ${fill(tone)}/>`
    out += `<path d="M${x - 3} ${top + 2}L${x + w / 2} ${top - 36}L${x + w + 3} ${top + 2}" fill="none" stroke-width="3" ${stroke('timber')}/>`
    if (winter) out += `<path d="M${x - 3} ${top - 1}L${x + w / 2} ${top - 39}L${x + w + 3} ${top - 1}" fill="none" stroke-width="3" ${stroke('ground')}/>`
    windows.push(`<circle cx="${x + w / 2}" cy="${top - 12}" r="6"/>`)
  } else if (b.top === 'step') {
    const s = w / 5
    out += `<path d="M${x} ${top + 1}V${top - 10}H${x + s}V${top - 20}H${x + 2 * s}V${top - 30}H${x + 3 * s}V${top - 20}H${x + 4 * s}V${top - 10}H${x + w}V${top + 1}Z" ${fill(tone)}/>`
    if (winter) out += `<path d="M${x} ${top - 10}h${r1(s)}M${r1(x + s)} ${top - 20}h${r1(s)}M${r1(x + 2 * s)} ${top - 30}h${r1(s)}M${r1(x + 3 * s)} ${top - 20}h${r1(s)}M${r1(x + 4 * s)} ${top - 10}h${r1(s)}" stroke-width="3" ${stroke('ground')}/>`
  } else {
    out += `<rect x="${x - 4}" y="${top - 6}" width="${w + 8}" height="8" ${fill('timber')}/>`
    if (winter) out += `<rect x="${x - 5}" y="${top - 9}" width="${w + 10}" height="4" rx="2" ${fill('ground')}/>`
  }
  // upper windows
  const cols = Math.max(2, Math.round(w / 32))
  const gap = w / cols
  const shopH = 48
  const rows = Math.max(1, Math.floor((h - shopH - 14) / 34))
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + gap * c + gap / 2 - 6
      const wy = top + 12 + r * 34
      windows.push(`<rect x="${r1(wx)}" y="${r1(wy)}" width="12" height="20" rx="6"/>`)
      out += `<rect x="${r1(wx - 2)}" y="${r1(wy + 20)}" width="16" height="3" ${fill('timber')} opacity=".6"/>`
    }
  }
  // ground floor
  out += `<rect x="${x}" y="${BASE - shopH - 4}" width="${w}" height="4" ${fill('timber')} opacity=".5"/>`
  windows.push(`<rect x="${x + 8}" y="${BASE - shopH + 8}" width="${w - 36}" height="${shopH - 16}" rx="2"/>`)
  out += `<rect x="${x + w - 22}" y="${BASE - 34}" width="14" height="34" rx="1.5" ${fill('timber')}/>`
  if (b.shop) {
    const n = Math.round(w / 12)
    let stripes = ''
    for (let i = 0; i < n; i++) {
      stripes += `<path d="M${r1(x + 2 + ((w - 4) / n) * i)} ${BASE - shopH}h${r1((w - 4) / n)}l2 16h${r1(-(w - 4) / n)}z" style="fill:${i % 2 ? '#ffffff' : b.shop === 'cafe' ? 'var(--heart)' : 'var(--brand-600)'}"/>`
    }
    out += stripes
    bulbs.push(...lightsAlong([x + 4, BASE - shopH + 18], [x + w - 4, BASE - shopH + 18], 10))
  }
  if (b.shop === 'cafe') {
    for (const tx of [x - 14, x + w + 4]) {
      out += `<ellipse cx="${tx + 6}" cy="${BASE - 16}" rx="9" ry="2.4" ${fill('house')}/><path d="M${tx + 6} ${BASE - 16}V${BASE}M${tx} ${BASE}h12" stroke-width="2" ${stroke('timber')}/>`
    }
  }
  return out
}

function lamp(x: number) {
  return (
    `<path d="M${x} ${BASE + 6}V${BASE - 96}" stroke-width="3.4" ${stroke('timber')}/>` +
    `<path d="M${x - 8} ${BASE - 96}h16l-3 -14h-10z" ${fill('timber')}/>` +
    `<circle cx="${x}" cy="${BASE - 102}" r="16" filter="url(#hs-blur)" style="fill:var(--window);opacity:var(--window-glow)"/>` +
    `<rect x="${x - 5}" y="${BASE - 108}" width="10" height="11" ${fill('window')}/>`
  )
}

export const city: SceneDef = {
  id: 'city',
  label: 'City old town',
  seasons: ['summer', 'winter'],
  tapWhat: 'the windows',
  colors: (season, dark) => {
    const winter = season === 'winter'
    return dark
      ? {
          'sky-top': '#1a2238', 'sky-mid': '#27304d', 'sky-low': '#34405f',
          far: '#2e3a5c', near: '#232d4a',
          ground: winter ? '#d7deeb' : '#4a5270', 'ground-shade': winter ? '#9eabc4' : '#363d57',
          cap: '#d7deeb', 'cap-shade': '#9eabc4',
          tree: '#10241b', 'tree-2': '#17321f',
          house: '#3a3f55', 'house-2': '#30354a', timber: '#1d1a22',
        }
      : {
          'sky-top': '#86a9d3', 'sky-mid': '#b3cce8', 'sky-low': '#e6eef7',
          far: '#a6b5cb', near: '#8394ad',
          ground: winter ? '#ffffff' : '#d9dde3', 'ground-shade': winter ? '#dfe6ef' : '#bfc6d0',
          cap: '#ffffff', 'cap-shade': '#dfe6ef',
          tree: '#2f5a45', 'tree-2': '#3d7357',
          house: '#ebebed', 'house-2': '#d4d7dc', timber: '#3d3a44',
        }
  },
  render({ season, bulbs, windows }) {
    const winter = season === 'winter'
    const row: Building[] = [
      { x: 60, w: 96, h: 118, tone: 'house', top: 'flat' },
      { x: 160, w: 96, h: 112, tone: 'house-2', top: 'gable' },
      { x: 260, w: 120, h: 128, tone: 'house', top: 'flat', shop: 'cafe' },
      { x: 384, w: 86, h: 132, tone: 'house-2', top: 'step' },
      { x: 474, w: 110, h: 116, tone: 'house', top: 'flat', shop: 'awning' },
      { x: 588, w: 90, h: 124, tone: 'house-2', top: 'gable' },
      { x: 682, w: 128, h: 120, tone: 'house', top: 'flat', shop: 'cafe' },
      { x: 814, w: 92, h: 132, tone: 'house-2', top: 'step' },
      { x: 910, w: 116, h: 114, tone: 'house', top: 'gable', shop: 'awning' },
      { x: 1030, w: 100, h: 128, tone: 'house-2', top: 'flat' },
      { x: 1134, w: 124, h: 118, tone: 'house', top: 'flat', shop: 'cafe' },
      { x: 1262, w: 96, h: 110, tone: 'house-2', top: 'gable' },
      { x: 1362, w: 96, h: 124, tone: 'house', top: 'flat' },
    ]
    let village = row.map((b) => townhouse(b, winter, bulbs, windows)).join('')
    // strands of lights zig-zagging across the street
    const swags: [Pt, Pt][] = [
      [[160, 580], [260, 572]],
      [[470, 574], [588, 578]],
      [[810, 570], [910, 580]],
      [[1130, 572], [1262, 582]],
    ]
    village += swags.map(([a, b]) => swag(a, b, bulbs, 18)).join('')

    return {
      far: skyline(17, 620, 70, 170, 'far', 3) + `<rect x="0" y="470" width="1440" height="150" fill="url(#hs-mist)"/>`,
      near: skyline(23, 640, 50, 110, 'near', 4),
      ridge:
        `<g>${[160, 300, 470, 620, 900, 1060, 1260].map((x, i) => roundTree(x, 650, 70, 50 + i)).join('')}</g>` +
        `<path d="M0 648H1440V760H0Z" ${fill('ground-shade')}/>`,
      village,
      villageFront: lamp(170) + lamp(600) + lamp(1040) + lamp(1300),
      front:
        `<path d="M0 690H1440V760H0Z" fill="url(#hs-bank)"/>` +
        `<path d="M0 694H1440" stroke-width="3" ${stroke('ground-shade')}/>` +
        // cobbles
        `<g ${fill('ground-shade')} opacity=".6">${Array.from({ length: 40 }, (_, i) => `<rect x="${(i * 37) % 1440}" y="${706 + (i % 3) * 14}" width="22" height="7" rx="3"/>`).join('')}</g>`,
      spot: [812, 731],
      trail: winter,
    }
  },
}
