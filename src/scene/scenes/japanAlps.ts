import { fill, lightsAlong, mountains, pine, pineRidge, pts, r1, stroke, swag, type Pt } from '../kit.ts'
import type { SceneDef } from '../types.ts'

/**
 * A snowy Japanese mountain village: jagged alps with a chairlift, a thatched gassho-zukuri
 * farmhouse, a vermilion torii with stone lanterns, and a little ryokan with a steaming onsen.
 */

const BASE = 676

/** Gassho-zukuri farmhouse: a huge, steep thatched roof with its gable facing us. */
function gassho(cx: number, winter: boolean, windows: string[]) {
  const half = 104
  const wall = 34
  const top = BASE - wall
  const apexY = top - 176
  let out = ''
  // ground floor
  out += `<rect x="${cx - half + 10}" y="${top}" width="${(half - 10) * 2}" height="${wall}" ${fill('house')}/>`
  out += `<path d="M${cx - half + 10} ${top + 1}H${cx + half - 10}" stroke-width="3" ${stroke('timber')}/>`
  for (const dx of [-70, -34, 22, 58]) windows.push(`<rect x="${cx + dx}" y="${top + 9}" width="14" height="16" rx="1"/>`)
  out += `<rect x="${cx - 9}" y="${top + 6}" width="18" height="${wall - 6}" ${fill('timber')}/>`
  // thatch: the outer roof
  out += `<polygon points="${pts([[cx, apexY - 6], [cx - half - 16, top + 4], [cx + half + 16, top + 4]])}" ${fill('thatch')}/>`
  // thatch texture
  let strands = ''
  for (let i = 1; i < 9; i++) {
    const t = i / 9
    strands += `M${r1(cx - (half + 16) * t)} ${r1(apexY - 6 + (top + 4 - apexY + 6) * t)}l10 -2`
    strands += `M${r1(cx + (half + 16) * t)} ${r1(apexY - 6 + (top + 4 - apexY + 6) * t)}l-10 -2`
  }
  out += `<path d="${strands}" stroke-width="1.4" ${stroke('thatch-2')}/>`
  // gable wall, set into the thatch, with its timber frame and three floors of little windows
  const g = (y: number) => ((y - (apexY + 26)) / (top - apexY - 26)) * (half - 18)
  out += `<polygon points="${pts([[cx, apexY + 26], [cx - half + 18, top], [cx + half - 18, top]])}" ${fill('house')}/>`
  let beams = ''
  for (const y of [top - 50, top - 98, top - 136]) beams += `M${r1(cx - g(y))} ${y}H${r1(cx + g(y))}`
  beams += `M${cx} ${apexY + 26}V${top}`
  out += `<path d="${beams}" stroke-width="2.4" ${stroke('timber')}/>`
  for (const [y, xs] of [
    [top - 42, [-58, -36, 22, 44]],
    [top - 90, [-36, 22]],
    [top - 128, [-14, 4]],
  ] as [number, number[]][]) {
    for (const dx of xs) windows.push(`<rect x="${cx + dx}" y="${y}" width="12" height="${y === top - 42 ? 26 : 20}" rx="1"/>`)
  }
  // snow lying thick on both slopes
  if (winter) {
    out += `<path d="M${cx} ${apexY - 12}L${cx - half - 20} ${top + 2}l9 6L${cx} ${apexY + 10}L${cx + half + 11} ${top + 8}l9-6z" ${fill('ground')}/>`
    out += `<path d="M${cx - half - 20} ${top + 2}q-4 8 3 12q5-4 6-6zM${cx + half + 20} ${top + 2}q4 8-3 12q-5-4-6-6z" ${fill('ground')}/>`
  }
  return out
}

/** A vermilion torii gate, flanked by two stone lanterns. */
function torii(cx: number, windows: string[]) {
  const w = 112
  const h = 116
  const top = BASE - h
  let out = ''
  // pillars
  out += `<path d="M${cx - w / 2 + 14} ${BASE}l4 -${h - 6}h9l3 ${h - 6}zM${cx + w / 2 - 30} ${BASE}l3 -${h - 6}h9l4 ${h - 6}z" ${fill('vermilion')}/>`
  // nuki (lower beam) and gakuzuka
  out += `<rect x="${cx - w / 2 + 2}" y="${top + 30}" width="${w - 4}" height="8" ${fill('vermilion')}/>`
  out += `<rect x="${cx - 4}" y="${top + 14}" width="8" height="16" ${fill('vermilion')}/>`
  // kasagi (top beam, curving up at the ends) with its dark cap
  out += `<path d="M${cx - w / 2 - 14} ${top + 2}Q${cx} ${top + 12} ${cx + w / 2 + 14} ${top + 2}l-4 10Q${cx} ${top + 20} ${cx - w / 2 - 10} ${top + 12}z" ${fill('vermilion')}/>`
  out += `<path d="M${cx - w / 2 - 16} ${top - 4}Q${cx} ${top + 6} ${cx + w / 2 + 16} ${top - 4}l-2 6Q${cx} ${top + 12} ${cx - w / 2 - 14} ${top + 2}z" ${fill('timber')}/>`
  // stone lanterns
  for (const lx of [cx - w / 2 - 44, cx + w / 2 + 44]) out += lantern(lx, windows)
  return out
}

function lantern(x: number, windows: string[]) {
  let out = ''
  out += `<rect x="${x - 4}" y="${BASE - 30}" width="8" height="30" ${fill('stone')}/>`
  out += `<rect x="${x - 10}" y="${BASE - 34}" width="20" height="5" rx="1" ${fill('stone')}/>`
  out += `<rect x="${x - 8}" y="${BASE - 50}" width="16" height="16" ${fill('stone')}/>`
  windows.push(`<rect x="${x - 4}" y="${BASE - 46}" width="8" height="9"/>`)
  out += `<path d="M${x - 15} ${BASE - 50}L${x} ${BASE - 62}L${x + 15} ${BASE - 50}z" ${fill('stone')}/>`
  out += `<circle cx="${x}" cy="${BASE - 64}" r="3" ${fill('stone')}/>`
  return out
}

/** A small two-storey ryokan with tiled roofs, glowing shoji and a noren curtain. */
function ryokan(x: number, winter: boolean, windows: string[]) {
  const w = 200
  let out = ''
  const roof = (y: number, x0: number, x1: number) => {
    let r = `<path d="M${x0 - 20} ${y + 4}Q${x0 - 8} ${y - 2} ${x0 + 6} ${y - 18}H${x1 - 6}Q${x1 + 8} ${y - 2} ${x1 + 20} ${y + 4}z" ${fill('tile')}/>`
    if (winter) r += `<path d="M${x0 + 4} ${y - 18}H${x1 - 4}q6 6 10 10H${x0 - 6}q4-4 10-10z" ${fill('ground')}/>`
    return r
  }
  // ground floor
  out += `<rect x="${x}" y="${BASE - 52}" width="${w}" height="52" ${fill('house')}/>`
  // first floor (set back a little)
  out += `<rect x="${x + 16}" y="${BASE - 104}" width="${w - 32}" height="40" ${fill('house')}/>`
  out += roof(BASE - 104, x + 16, x + w - 16)
  out += roof(BASE - 52, x, x + w)
  // posts
  out += `<path d="M${x + 2} ${BASE - 48}V${BASE}M${x + w - 2} ${BASE - 48}V${BASE}M${x + 18} ${BASE - 100}V${BASE - 64}M${x + w - 18} ${BASE - 100}V${BASE - 64}" stroke-width="4" ${stroke('timber')}/>`
  // shoji: a long glowing band upstairs, two panels downstairs
  for (let i = 0; i < 5; i++) windows.push(`<rect x="${x + 30 + i * 30}" y="${BASE - 96}" width="24" height="24" rx="1"/>`)
  windows.push(`<rect x="${x + 14}" y="${BASE - 42}" width="46" height="30" rx="1"/>`)
  windows.push(`<rect x="${x + w - 60}" y="${BASE - 42}" width="46" height="30" rx="1"/>`)
  // shoji lattice
  let lattice = ''
  for (let i = 0; i < 5; i++) lattice += `M${x + 42 + i * 30} ${BASE - 96}v24M${x + 30 + i * 30} ${BASE - 84}h24`
  lattice += `M${x + 37} ${BASE - 42}v30M${x + w - 37} ${BASE - 42}v30M${x + 14} ${BASE - 27}h46M${x + w - 60} ${BASE - 27}h46`
  out += `<path d="${lattice}" stroke-width="1.2" ${stroke('timber')} opacity=".55"/>`
  // doorway with a noren curtain
  out += `<rect x="${x + w / 2 - 20}" y="${BASE - 44}" width="40" height="44" ${fill('timber')}/>`
  out += `<path d="M${x + w / 2 - 22} ${BASE - 46}h44v20h-44zM${x + w / 2 - 1} ${BASE - 46}v20" ${fill('vermilion')}/>`
  out += `<path d="M${x + w / 2} ${BASE - 46}v20" stroke-width="2" ${stroke('timber')}/>`
  return out
}

/** A chairlift climbing the near slope. */
function chairlift(a: Pt, b: Pt) {
  const towers = 5
  let out = `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke-width="1.4" ${stroke('timber')} opacity=".75"/>`
  for (let i = 0; i <= towers; i++) {
    const t = i / towers
    const x = r1(a[0] + (b[0] - a[0]) * t)
    const y = r1(a[1] + (b[1] - a[1]) * t)
    out += `<path d="M${x} ${y}v26M${x - 5} ${y}h10" stroke-width="2" ${stroke('timber')} opacity=".75"/>`
  }
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9
    const x = r1(a[0] + (b[0] - a[0]) * t)
    const y = r1(a[1] + (b[1] - a[1]) * t)
    out += `<path d="M${x} ${y}v9" stroke-width="1" ${stroke('timber')}/><path d="M${x - 4} ${y + 9}h8v4h-8z" ${fill('vermilion')}/>`
  }
  return out
}

/** A small outdoor bath with steam curling off it. */
function onsen(x: number) {
  let out = `<ellipse cx="${x}" cy="${BASE + 4}" rx="46" ry="8" ${fill('stone')}/>`
  out += `<ellipse cx="${x}" cy="${BASE + 3}" rx="38" ry="5" ${fill('water')}/>`
  out += `<g class="hs-steam" style="fill:var(--ground-shade)" opacity=".5">`
  for (const [dx, dy, r] of [[-18, -8, 5], [-12, -18, 6], [-4, -30, 7], [8, -10, 5], [14, -22, 6], [20, -34, 7]] as number[][]) {
    out += `<circle cx="${x + dx}" cy="${BASE + dy}" r="${r}"/>`
  }
  return out + '</g>'
}

/** Red paper chōchin lanterns hung along a wire. */
function chochin(a: Pt, b: Pt, bulbs: Pt[]) {
  const wire = swag(a, b, [], 14)
  const spots = lightsAlong(a, b, 30, 14).slice(1, -1)
  let out = wire
  for (const [x, y] of spots) {
    out += `<path d="M${x} ${y}v3" stroke-width="1" ${stroke('timber')}/>`
    out += `<ellipse cx="${x}" cy="${y + 10}" rx="5.5" ry="7.5" ${fill('vermilion')}/>`
    out += `<path d="M${x - 4} ${y + 3}h8M${x - 4} ${y + 17}h8" stroke-width="1.6" ${stroke('timber')}/>`
    bulbs.push([x, y + 10])
  }
  return out
}

const winterDay = {
  'sky-top': '#8da6cc', 'sky-mid': '#b9c8df', 'sky-low': '#e6ecf4',
  far: '#9aa9c6', near: '#6c7e98',
  ground: '#ffffff', 'ground-shade': '#dde5ef', cap: '#ffffff', 'cap-shade': '#d9e2ee',
  tree: '#22403a', 'tree-2': '#2c5148',
  house: '#ece6da', 'house-2': '#d8d0c2', timber: '#3b2f2a',
  thatch: '#a58a5e', 'thatch-2': '#8a7149', tile: '#4a4f5e', stone: '#b4b2ad',
  vermilion: '#d2412f', water: '#8fb2cf',
}
const winterNight = {
  'sky-top': '#161d33', 'sky-mid': '#222b47', 'sky-low': '#323d5c',
  far: '#3a4670', near: '#222a45',
  ground: '#d5dceb', 'ground-shade': '#9daac3', cap: '#d5dceb', 'cap-shade': '#9aa7c0',
  tree: '#0d1f1a', 'tree-2': '#142c25',
  house: '#3c3d4f', 'house-2': '#323344', timber: '#17141a',
  thatch: '#4d4336', 'thatch-2': '#3a3229', tile: '#1f2230', stone: '#6c6f7d',
  vermilion: '#a8342a', water: '#3a4b72',
}

export const japanAlps: SceneDef = {
  id: 'japan-alps',
  label: 'Japanese alps village',
  seasons: ['winter'],
  tapWhat: 'the village',
  colors: (_season, dark) => (dark ? winterNight : winterDay),
  render({ season, bulbs, windows }) {
    const winter = season === 'winter'
    // the jagged Northern Alps
    const farPeaks: Pt[] = [
      [-20, 430], [70, 360], [130, 392], [210, 300], [270, 350], [330, 268], [400, 330], [470, 296], [540, 352],
      [620, 318], [700, 372], [780, 300], [850, 340], [930, 250], [990, 300], [1060, 228], [1130, 300], [1200, 270],
      [1270, 330], [1350, 286], [1460, 360],
    ]
    const nearPeaks: Pt[] = [
      [-20, 520], [110, 448], [230, 500], [340, 470], [460, 530], [580, 512], [700, 560], [830, 540],
      [960, 500], [1080, 540], [1200, 480], [1320, 520], [1460, 470],
    ]

    let village = ''
    village += gassho(250, winter, windows)
    village += chochin([360, 618], [470, 604], bulbs)
    village += `<rect x="468" y="602" width="4" height="74" ${fill('timber')}/>`
    village += torii(624, windows)
    village += ryokan(1000, winter, windows)
    village += chochin([1196, 626], [1290, 610], bulbs)
    village += `<rect x="1288" y="606" width="4" height="70" ${fill('timber')}/>`

    return {
      far: mountains(farPeaks, 640, 'far', winter ? 58 : 24, 21),
      near:
        mountains(nearPeaks, 650, 'near', winter ? 22 : 0, 22) +
        chairlift([1060, 596], [1400, 440]) +
        `<rect x="0" y="470" width="1440" height="150" fill="url(#hs-mist)"/>`,
      ridge:
        `<g ${fill('tree-2')} opacity=".95">${pineRidge(23, 640, -10, 1460, 0.85)}</g>` +
        `<path d="M0 640C220 630 470 646 720 636S1200 626 1440 640V760H0Z" ${fill('ground')}/>`,
      village,
      villageFront:
        pine(90, 684, 120, 51, winter) + pine(430, 684, 84, 52, winter) + pine(905, 684, 62, 53, winter) +
        pine(960, 686, 76, 54, winter) + pine(1370, 686, 120, 55, winter) + onsen(1246),
      front:
        `<path d="M0 694C180 680 360 704 560 698S940 694 1140 702 1360 688 1440 694V760H0Z" fill="url(#hs-bank)"/>` +
        pine(30, 744, 320, 61, winter) + pine(150, 752, 220, 62, winter) + pine(1300, 752, 240, 63, winter) + pine(1408, 744, 330, 64, winter) +
        `<path d="M-10 732C120 716 260 742 420 736S760 742 940 736 1260 722 1450 734V770H-10Z" ${fill('ground')}/>`,
      spot: [812, 731],
      trail: winter,
    }
  },
}
