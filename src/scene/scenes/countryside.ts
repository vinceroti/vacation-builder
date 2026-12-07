import { cypress, fill, lightsAlong, pts, r1, rng, roundTree, stroke, swag, type Pt } from '../kit.ts'
import type { SceneDef } from '../types.ts'

/** Rolling hills, a vineyard, cypress-lined lane and a farmhouse with a pergola of lights. */

const BASE = 676

/** A smooth hill line as an SVG path (filled down to the bottom). */
function hillPath(f: (x: number) => number) {
  let d = `M-20 ${r1(f(-20))}`
  for (let x = 0; x <= 1460; x += 20) d += `L${x} ${r1(f(x))}`
  return `${d}V760H-20Z`
}

const farHill = (x: number) => 560 - 34 * Math.sin(x / 210 + 0.6) - 18 * Math.sin(x / 90 + 2)
const nearHill = (x: number) => 612 - 40 * Math.sin(x / 260 - 0.4) - 10 * Math.sin(x / 70)

function farmhouse(x: number, bulbs: Pt[], windows: string[]) {
  const w = 210
  const h = 92
  const top = BASE - h
  let out = ''
  // tower
  const tx = x - 46
  out += `<rect x="${tx}" y="${BASE - 148}" width="54" height="148" ${fill('house-2')}/>`
  out += `<polygon points="${pts([[tx - 6, BASE - 146], [tx + 27, BASE - 172], [tx + 60, BASE - 146]])}" ${fill('roof')}/>`
  windows.push(`<rect x="${tx + 20}" y="${BASE - 132}" width="14" height="20" rx="7"/>`)
  windows.push(`<rect x="${tx + 20}" y="${BASE - 92}" width="14" height="18" rx="2"/>`)
  // main house + hip roof
  out += `<rect x="${x}" y="${top}" width="${w}" height="${h}" ${fill('house')}/>`
  out += `<polygon points="${pts([[x - 12, top + 2], [x + 40, top - 30], [x + w - 40, top - 30], [x + w + 12, top + 2]])}" ${fill('roof')}/>`
  let tiles = ''
  for (let y = top - 24; y < top; y += 7) tiles += `M${x - 4} ${y + 2}H${x + w + 4}`
  out += `<path d="${tiles}" stroke="#000" stroke-opacity=".12" stroke-width="1.2"/>`
  // shuttered windows
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 5; c++) {
      if (r === 1 && c === 2) continue
      const wx = x + 18 + c * 38
      const wy = top + 12 + r * 40
      windows.push(`<rect x="${wx}" y="${wy}" width="14" height="20" rx="1.5"/>`)
      out += `<rect x="${wx - 7}" y="${wy}" width="6" height="20" ${fill('tree-2')}/><rect x="${wx + 15}" y="${wy}" width="6" height="20" ${fill('tree-2')}/>`
    }
  }
  out += `<path d="M${x + w / 2 - 10} ${BASE}v-26a10 10 0 0 1 20 0v26z" ${fill('timber')}/>`
  bulbs.push(...lightsAlong([x - 10, top + 4], [x + w + 10, top + 4], 12))
  return out
}

function pergola(x: number, w: number, winter: boolean, bulbs: Pt[]) {
  const top = BASE - 70
  let out = ''
  for (const px of [x, x + w / 2, x + w]) out += `<rect x="${px - 3}" y="${top}" width="6" height="70" ${fill('timber')}/>`
  out += `<rect x="${x - 10}" y="${top - 6}" width="${w + 20}" height="7" ${fill('timber')}/>`
  // vines over the top
  const rand = rng(31)
  let leaves = ''
  for (let i = 0; i < (winter ? 0 : 30); i++) leaves += `<circle cx="${r1(x - 8 + rand() * (w + 16))}" cy="${r1(top - 6 + rand() * 10)}" r="${r1(4 + rand() * 4)}"/>`
  out += `<g ${fill('vine')}>${leaves}</g>`
  // table + bench
  out += `<rect x="${x + 20}" y="${BASE - 24}" width="${w - 40}" height="5" ${fill('timber')}/><path d="M${x + 30} ${BASE - 19}V${BASE}M${x + w - 30} ${BASE - 19}V${BASE}" stroke-width="3" ${stroke('timber')}/>`
  out += swag([x, top + 4], [x + w / 2, top + 4], bulbs, 10, 10)
  out += swag([x + w / 2, top + 4], [x + w, top + 4], bulbs, 10, 10)
  return out
}

export const countryside: SceneDef = {
  id: 'countryside',
  label: 'Countryside & vineyards',
  seasons: ['summer', 'winter'],
  tapWhat: 'the farmhouse',
  colors: (season, dark) => {
    const winter = season === 'winter'
    if (dark) {
      return {
        'sky-top': '#1a2238', 'sky-mid': '#27304d', 'sky-low': '#34405f',
        far: '#2f3b58', near: winter ? '#3a4766' : '#26344a',
        ground: winter ? '#c7d0e0' : '#2c3b3a', 'ground-shade': winter ? '#97a3bb' : '#223030',
        cap: '#c7d0e0', 'cap-shade': '#97a3bb',
        tree: '#0f1f15', 'tree-2': '#16291c',
        house: '#3a3f55', 'house-2': '#30354a', timber: '#1d1a22', roof: '#4a3a44', vine: winter ? '#55607a' : '#1c2a26',
      }
    }
    return {
      'sky-top': '#86acd6', 'sky-mid': '#b5d0ea', 'sky-low': '#e8f0f6',
      far: winter ? '#b9c6d6' : '#a3b8c6', near: winter ? '#d5dde6' : '#9cb486',
      ground: winter ? '#f4f7fa' : '#adc28b', 'ground-shade': winter ? '#dbe3ec' : '#8ea86f',
      cap: '#ffffff', 'cap-shade': '#dfe6ef',
      tree: '#33502f', 'tree-2': '#46683c',
      house: '#eceae6', 'house-2': '#d9d6d1', timber: '#56493f', roof: '#b0644a', vine: winter ? '#8b9099' : '#5f7a45',
    }
  },
  render({ season, bulbs, windows }) {
    const winter = season === 'winter'
    // vineyard rows following the near hill, on the right-hand slope
    let rows = ''
    for (let r = 0; r < 9; r++) {
      let d = ''
      for (let x = 860; x <= 1460; x += 20) d += `${x === 860 ? 'M' : 'L'}${x} ${r1(nearHill(x) + 10 + r * 9 + (x - 860) * 0.02 * r)}`
      rows += `<path d="${d}"/>`
    }
    // a lane winding up to the house, lined with cypress
    const lane = `<path d="M760 700C720 686 700 676 690 664S640 650 600 646" fill="none" stroke-width="16" ${stroke('ground-shade')} stroke-linecap="round"/>`
    const cypresses = [580, 650, 740, 1000, 1040, 1250, 1300]
      .map((x, i) => cypress(x, 650 + (i % 2) * 3, 64 + (i % 3) * 10))
      .join('')

    let village = farmhouse(420, bulbs, windows) + pergola(660, 130, winter, bulbs)
    // a little stone barn on the far right
    village += `<rect x="1080" y="${BASE - 64}" width="110" height="64" ${fill('house-2')}/>`
    village += `<polygon points="${pts([[1072, BASE - 62], [1135, BASE - 96], [1198, BASE - 62]])}" ${fill('roof')}/>`
    windows.push(`<rect x="1098" y="${BASE - 46}" width="14" height="16" rx="1.5"/>`)
    windows.push(`<rect x="1158" y="${BASE - 46}" width="14" height="16" rx="1.5"/>`)
    village += `<rect x="1124" y="${BASE - 36}" width="22" height="36" rx="2" ${fill('timber')}/>`
    bulbs.push(...lightsAlong([1074, BASE - 60], [1135, BASE - 94], 10))
    bulbs.push(...lightsAlong([1135, BASE - 94], [1196, BASE - 60], 10).slice(1))

    // wildflowers in the foreground (summer)
    const rand = rng(77)
    let flowers = ''
    if (!winter) {
      for (let i = 0; i < 70; i++) {
        const x = rand() * 1440
        if (x > 700 && x < 900) continue
        flowers += `<circle cx="${r1(x)}" cy="${r1(712 + rand() * 40)}" r="${r1(1.6 + rand() * 1.6)}" style="fill:var(--${rand() < 0.5 ? 'heart-300' : 'glow'})"/>`
      }
    }

    return {
      defs: `<clipPath id="hs-vine-clip"><path d="${hillPath(nearHill)}"/></clipPath>`,
      far: `<path d="${hillPath(farHill)}" ${fill('far')}/>` + `<rect x="0" y="470" width="1440" height="150" fill="url(#hs-mist)"/>`,
      near:
        `<path d="${hillPath(nearHill)}" ${fill('near')}/>` +
        `<g clip-path="url(#hs-vine-clip)" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="2 5" ${stroke('vine')}>${rows}</g>`,
      ridge:
        `<path d="M0 648C200 640 420 656 720 648S1200 640 1440 652V760H0Z" ${fill('ground')}/>` + lane + cypresses,
      village,
      villageFront: roundTree(960, 684, 80, 41) + roundTree(1260, 684, 92, 42) + roundTree(340, 684, 70, 43),
      front:
        `<path d="M0 694C180 680 360 704 560 698S940 694 1140 702 1360 688 1440 694V760H0Z" fill="url(#hs-bank)"/>` +
        `<path d="M-10 732C120 716 260 742 420 736S760 742 940 736 1260 722 1450 734V770H-10Z" ${fill('ground')}/>` +
        flowers,
      overlay: cypress(60, 780, 330) + cypress(130, 780, 230) + cypress(1330, 780, 250) + cypress(1400, 780, 340),
      spot: [812, 731],
      trail: winter,
    }
  },
}
