import { fill, lightsAlong, mountains, pine, pineRidge, pts, r1, swag, type Pt } from '../kit.ts'
import type { SceneDef } from '../types.ts'

/** A half-timbered alpine village with an onion-dome church, strung with lights. */

const BASE = 672

interface House {
  x: number
  w: number
  h: number
  roof: number
  tone: 'house' | 'house-2'
}

function house(hs: House, bulbs: Pt[], windows: string[]) {
  const { x, w, h, roof, tone } = hs
  const top = BASE - h
  const ov = 7
  const apex: Pt = [x + w / 2, top - roof]
  let out = ''
  out += `<rect x="${x}" y="${top}" width="${w}" height="${h}" ${fill(tone)}/>`
  out += `<polygon points="${pts([[x, top], apex, [x + w, top]])}" ${fill(tone)}/>`
  const beam = top + h * 0.42
  const t = `stroke-width="2.4" style="stroke:var(--timber)" fill="none"`
  out += `<path d="M${x} ${r1(beam)}H${x + w}M${x + 1} ${top}V${BASE}M${x + w - 1} ${top}V${BASE}M${x} ${top}H${x + w}" ${t}/>`
  out += `<path d="M${x} ${r1(beam)}L${x + w * 0.22} ${top}M${x + w} ${r1(beam)}L${x + w * 0.78} ${top}M${x + w / 2} ${top}V${r1(top - roof * 0.55)}" ${t}/>`
  out += `<polygon points="${pts([[x - ov, top + 5], [apex[0], apex[1] + 3], [x + w + ov, top + 5], [x + w + ov, top + 9], [apex[0], apex[1] + 9], [x - ov, top + 9]])}" ${fill('timber')}/>`
  out += `<polygon points="${pts([[x - ov, top + 5], [apex[0], apex[1] - 4], [x + w + ov, top + 5], [x + w + ov - 4, top + 8], [apex[0], apex[1] + 3], [x - ov + 4, top + 8]])}" ${fill('ground')}/>`
  const cols = Math.max(2, Math.floor(w / 26))
  const gap = w / cols
  for (let c = 0; c < cols; c++) {
    const wx = x + gap * c + gap / 2 - 5
    windows.push(`<rect x="${r1(wx)}" y="${r1(top + h * 0.12)}" width="10" height="13" rx="1.5"/>`)
    if (!(c === Math.floor(cols / 2) && cols % 2 === 1)) {
      windows.push(`<rect x="${r1(wx)}" y="${r1(beam + h * 0.14)}" width="10" height="14" rx="1.5"/>`)
    }
  }
  windows.push(`<rect x="${r1(apex[0] - 5)}" y="${r1(top - roof * 0.42)}" width="10" height="11" rx="5"/>`)
  if (cols % 2 === 1) {
    const dx = x + w / 2 - 7
    out += `<path d="M${r1(dx)} ${BASE}v-20a7 7 0 0 1 14 0v20z" ${fill('timber')}/>`
  }
  bulbs.push(...lightsAlong([x - ov + 2, top + 10], [apex[0], apex[1] + 6]))
  bulbs.push(...lightsAlong([apex[0], apex[1] + 6], [x + w + ov - 2, top + 10]).slice(1))
  return out
}

function church(cx: number, bulbs: Pt[], windows: string[]) {
  const w = 46
  const x = cx - w / 2
  const h = 150
  const top = BASE - h
  let out = ''
  out += `<rect x="${cx - 40}" y="${BASE - 64}" width="80" height="64" ${fill('house-2')}/>`
  out += `<polygon points="${pts([[cx - 46, BASE - 60], [cx, BASE - 104], [cx + 46, BASE - 60]])}" ${fill('ground')}/>`
  out += `<rect x="${x}" y="${top}" width="${w}" height="${h}" ${fill('house')}/>`
  out += `<path d="M${x} ${top + 44}H${x + w}M${x} ${top}H${x + w}" stroke-width="2.4" style="stroke:var(--timber)"/>`
  out += `<circle cx="${cx}" cy="${top + 22}" r="11" ${fill('window')}/>`
  out += `<path d="M${cx} ${top + 22}V${top + 15}M${cx} ${top + 22}h5" stroke-width="1.6" style="stroke:var(--timber)"/>`
  windows.push(`<rect x="${cx - 14}" y="${top + 58}" width="9" height="22" rx="4.5"/>`)
  windows.push(`<rect x="${cx + 5}" y="${top + 58}" width="9" height="22" rx="4.5"/>`)
  windows.push(`<rect x="${cx - 5}" y="${top + 100}" width="10" height="24" rx="5"/>`)
  const d = top
  out += `<rect x="${x - 3}" y="${d - 6}" width="${w + 6}" height="8" ${fill('timber')}/>`
  out += `<path d="M${x} ${d - 6}C${x - 6} ${d - 30} ${cx - 16} ${d - 34} ${cx - 8} ${d - 52}C${cx - 4} ${d - 60} ${cx - 2} ${d - 64} ${cx} ${d - 70}C${cx + 2} ${d - 64} ${cx + 4} ${d - 60} ${cx + 8} ${d - 52}C${cx + 16} ${d - 34} ${x + w + 6} ${d - 30} ${x + w} ${d - 6}Z" ${fill('roof')}/>`
  out += `<path d="M${x + 2} ${d - 10}C${x} ${d - 26} ${cx - 14} ${d - 34} ${cx - 8} ${d - 50}C${cx - 2} ${d - 40} ${cx - 10} ${d - 24} ${x + 2} ${d - 10}Z" ${fill('ground')} opacity=".95"/>`
  out += `<path d="M${cx} ${d - 70}V${d - 92}M${cx - 6} ${d - 84}H${cx + 6}" stroke-width="2.4" style="stroke:var(--window)"/>`
  bulbs.push(...lightsAlong([x - 2, d - 8], [cx, d - 66], 9))
  bulbs.push(...lightsAlong([cx, d - 66], [x + w + 2, d - 8], 9).slice(1))
  return out
}

export const snowyVillage: SceneDef = {
  id: 'snowy-village',
  label: 'Snowy village',
  seasons: ['winter'],
  tapWhat: 'the village',
  colors: (_season, dark) =>
    dark
      ? {
          'sky-top': '#1a2238', 'sky-mid': '#27304d', 'sky-low': '#34405f',
          far: '#3a4770', near: '#222b47',
          ground: '#d7deeb', 'ground-shade': '#9eabc4', cap: '#d7deeb', 'cap-shade': '#9eabc4',
          tree: '#0f2218', 'tree-2': '#173324',
          house: '#3a3f55', 'house-2': '#30354a', timber: '#1d1a22',
        }
      : {
          'sky-top': '#8fa3c4', 'sky-mid': '#b6c3da', 'sky-low': '#e3eaf3',
          far: '#9aa8c3', near: '#7385a8',
          ground: '#ffffff', 'ground-shade': '#dfe6ef', cap: '#ffffff', 'cap-shade': '#dfe6ef',
          tree: '#1f3d2b', 'tree-2': '#2c5a3f',
          house: '#eceae7', 'house-2': '#d6d5d3', timber: '#4a3c38',
        },
  render({ bulbs, windows }) {
    const houses: House[] = [
      { x: 150, w: 84, h: 78, roof: 60, tone: 'house-2' },
      { x: 268, w: 96, h: 92, roof: 70, tone: 'house' },
      { x: 392, w: 104, h: 100, roof: 78, tone: 'house-2' },
      { x: 512, w: 78, h: 82, roof: 64, tone: 'house' },
      { x: 604, w: 74, h: 112, roof: 66, tone: 'house-2' },
      { x: 770, w: 82, h: 96, roof: 70, tone: 'house' },
      { x: 866, w: 108, h: 84, roof: 76, tone: 'house-2' },
      { x: 990, w: 84, h: 104, roof: 70, tone: 'house' },
      { x: 1094, w: 98, h: 86, roof: 68, tone: 'house-2' },
      { x: 1210, w: 80, h: 74, roof: 58, tone: 'house' },
    ]
    let village = houses.map((h) => house(h, bulbs, windows)).join('') + church(722, bulbs, windows)
    const swags: [Pt, Pt][] = [
      [[497, 600], [604, 584]],
      [[852, 590], [990, 594]],
      [[234, 610], [392, 600]],
      [[1074, 598], [1210, 612]],
    ]
    village += swags.map(([a, b]) => swag(a, b, bulbs)).join('')

    const farPeaks: Pt[] = [
      [-20, 485], [80, 415], [170, 455], [260, 363], [340, 417], [430, 381], [520, 307], [600, 385],
      [712, 241], [800, 345], [878, 307], [960, 377], [1060, 281], [1150, 363], [1240, 325], [1330, 397], [1460, 345],
    ]
    const nearPeaks: Pt[] = [
      [-20, 565], [110, 497], [230, 551], [350, 475], [470, 533], [560, 515], [650, 573], [760, 565],
      [850, 515], [930, 475], [1030, 537], [1130, 491], [1250, 545], [1350, 501], [1460, 555],
    ]

    return {
      far: mountains(farPeaks, 640, 'far', 46, 11),
      near: mountains(nearPeaks, 660, 'near', 22, 12) + `<rect x="0" y="470" width="1440" height="150" fill="url(#hs-mist)"/>`,
      ridge:
        `<g ${fill('tree-2')} opacity=".9">${pineRidge(21, 612, -10, 1460)}</g>` +
        `<path d="M0 628C220 612 420 636 720 622S1200 610 1440 626V760H0Z" ${fill('ground')}/>` +
        `<path d="M0 640C260 632 520 650 760 640S1200 634 1440 644V652C1180 646 980 656 720 652S240 644 0 652Z" ${fill('ground-shade')} opacity=".5"/>`,
      village,
      villageFront: pine(352, 676, 86, 31) + pine(1080, 676, 80, 32) + pine(108, 680, 110, 33) + pine(1330, 680, 104, 34),
      front:
        `<path d="M0 690C180 676 360 700 560 694S940 690 1140 698 1360 684 1440 690V760H0Z" fill="url(#hs-bank)"/>` +
        pine(36, 740, 330, 41) + pine(150, 752, 230, 42) + pine(1296, 752, 250, 43) + pine(1404, 744, 340, 44) +
        `<path d="M-10 732C120 716 260 742 420 736S760 742 940 736 1260 722 1450 734V770H-10Z" ${fill('ground')}/>`,
      spot: [812, 731],
      trail: true,
    }
  },
}
