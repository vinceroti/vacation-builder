import { fill, lightsAlong, mountains, pine, pineRidge, pts, r1, rng, shimmer, stroke, swag, type Pt } from '../kit.ts'
import type { SceneDef } from '../types.ts'

/** An A-frame cabin on a mountain lake, with a couple of little log cabins nearby. */

const BASE = 676

function aFrame(cx: number, winter: boolean, bulbs: Pt[], windows: string[]) {
  const half = 86
  const h = 156
  const apex: Pt = [cx, BASE - h]
  let out = ''
  // chimney + smoke
  out += `<rect x="${cx + 34}" y="${BASE - 128}" width="14" height="40" ${fill('timber')}/>`
  out += `<g class="hs-steam" style="fill:var(--ground-shade)" opacity=".35"><circle cx="${cx + 43}" cy="${BASE - 136}" r="4"/><circle cx="${cx + 48}" cy="${BASE - 145}" r="5"/><circle cx="${cx + 55}" cy="${BASE - 156}" r="6"/></g>`
  // roof (outer A)
  out += `<polygon points="${pts([apex, [cx - half - 8, BASE], [cx + half + 8, BASE]])}" ${fill('timber')}/>`
  if (winter) {
    out += `<path d="M${cx} ${apex[1] - 4}L${cx - half - 10} ${BASE - 2}l7 2L${cx} ${apex[1] + 8}L${cx + half + 3} ${BASE}l7-2z" ${fill('ground')}/>`
  }
  // gable wall
  out += `<polygon points="${pts([[cx, apex[1] + 22], [cx - half + 14, BASE], [cx + half - 14, BASE]])}" ${fill('house')}/>`
  // vertical boards
  let boards = ''
  for (let x = cx - half + 26; x < cx + half - 20; x += 12) boards += `M${x} ${BASE}V${r1(apex[1] + 22 + ((h - 22) * Math.abs(x - cx)) / (half - 14))}`
  out += `<path d="${boards}" stroke-width="1" ${stroke('house-2')}/>`
  // windows: triangle up top, a row of tall panes below
  windows.push(`<path d="M${cx} ${apex[1] + 44}L${cx - 26} ${BASE - 86}H${cx + 26}Z"/>`)
  for (const dx of [-46, -24, 14, 36]) windows.push(`<rect x="${cx + dx}" y="${BASE - 74}" width="12" height="40" rx="1.5"/>`)
  // door
  out += `<rect x="${cx - 8}" y="${BASE - 40}" width="16" height="32" rx="1.5" ${fill('timber')}/>`
  // deck + railing
  out += `<rect x="${cx - half - 20}" y="${BASE - 8}" width="${(half + 20) * 2}" height="8" ${fill('timber')}/>`
  out += `<path d="M${cx - half - 18} ${BASE - 22}H${cx - 14}M${cx + 14} ${BASE - 22}H${cx + half + 18}M${cx - half - 16} ${BASE - 22}v14M${cx - 60} ${BASE - 22}v14M${cx - 30} ${BASE - 22}v14M${cx + 30} ${BASE - 22}v14M${cx + 60} ${BASE - 22}v14M${cx + half + 16} ${BASE - 22}v14" stroke-width="2" ${stroke('timber')}/>`
  bulbs.push(...lightsAlong([cx - half - 4, BASE - 6], [cx, apex[1] + 8], 11))
  bulbs.push(...lightsAlong([cx, apex[1] + 8], [cx + half + 4, BASE - 6], 11).slice(1))
  return out
}

function logCabin(x: number, w: number, h: number, winter: boolean, bulbs: Pt[], windows: string[]) {
  const top = BASE - h
  const roof = h * 0.62
  const apex: Pt = [x + w / 2, top - roof]
  let out = `<rect x="${x}" y="${top}" width="${w}" height="${h}" ${fill('house-2')}/>`
  let logs = ''
  for (let y = top + 7; y < BASE; y += 7) logs += `M${x} ${y}H${x + w}`
  out += `<path d="${logs}" stroke-width="1.2" ${stroke('timber')} opacity=".35"/>`
  out += `<polygon points="${pts([[x - 8, top + 3], apex, [x + w + 8, top + 3]])}" ${fill('timber')}/>`
  if (winter) out += `<polygon points="${pts([[x - 9, top + 1], [apex[0], apex[1] - 3], [x + w + 9, top + 1], [x + w + 4, top + 5], [apex[0], apex[1] + 4], [x - 4, top + 5]])}" ${fill('ground')}/>`
  windows.push(`<rect x="${x + 10}" y="${top + 14}" width="12" height="12" rx="1.5"/>`)
  windows.push(`<rect x="${x + w - 22}" y="${top + 14}" width="12" height="12" rx="1.5"/>`)
  out += `<rect x="${x + w / 2 - 6}" y="${BASE - 22}" width="12" height="22" rx="1.5" ${fill('timber')}/>`
  bulbs.push(...lightsAlong([x - 6, top + 6], apex, 10))
  bulbs.push(...lightsAlong(apex, [x + w + 6, top + 6], 10).slice(1))
  return out
}

const winterDay = {
  'sky-top': '#8fa3c4', 'sky-mid': '#b6c3da', 'sky-low': '#e3eaf3',
  far: '#9aa8c3', near: '#6f8096',
  ground: '#ffffff', 'ground-shade': '#dfe6ef', cap: '#ffffff', 'cap-shade': '#dfe6ef',
  tree: '#24453a', 'tree-2': '#2f5a4a',
  house: '#e7e5e2', 'house-2': '#d3d2d0', timber: '#4f4038',
  water: '#8fa9c6', 'water-2': '#c4d3e4',
}
const winterNight = {
  'sky-top': '#1a2238', 'sky-mid': '#27304d', 'sky-low': '#34405f',
  far: '#3a4770', near: '#222b47',
  ground: '#d7deeb', 'ground-shade': '#9eabc4', cap: '#d7deeb', 'cap-shade': '#9eabc4',
  tree: '#0f2218', 'tree-2': '#173324',
  house: '#3a3f55', 'house-2': '#30354a', timber: '#1d1a22',
  water: '#2a3658', 'water-2': '#3a4870',
}

export const mountainCabin: SceneDef = {
  id: 'mountain-cabin',
  label: 'Mountain lake cabin',
  seasons: ['winter', 'summer'],
  tapWhat: 'the cabins',
  colors: (season, dark) => {
    if (season === 'winter') return dark ? winterNight : winterDay
    return dark
      ? {
          ...winterNight,
          far: '#34405f', near: '#1f2a3d',
          ground: '#2a3a33', 'ground-shade': '#1f2c27', cap: '#b9c4d6', 'cap-shade': '#8995ab',
          tree: '#0f1f19', 'tree-2': '#16291f',
          water: '#1f2b47', 'water-2': '#2c3a5c',
        }
      : {
          ...winterDay,
          'sky-top': '#7fa6d1', 'sky-mid': '#a9c7e6', 'sky-low': '#e1edf7',
          far: '#8ea3bf', near: '#5d7f78',
          ground: '#86ab7f', 'ground-shade': '#6a9466', cap: '#f4f7fb', 'cap-shade': '#d5dfeb',
          water: '#5d93c4', 'water-2': '#9cc3e4',
        }
  },
  render({ season, bulbs, windows }) {
    const winter = season === 'winter'
    const rand = rng(5)

    const farPeaks: Pt[] = [
      [-20, 470], [90, 400], [190, 445], [300, 330], [380, 400], [470, 352], [560, 290], [640, 370],
      [740, 250], [830, 350], [910, 300], [1000, 372], [1100, 268], [1190, 350], [1280, 310], [1370, 380], [1460, 340],
    ]
    const nearPeaks: Pt[] = [
      [-20, 560], [120, 500], [250, 548], [360, 488], [480, 540], [600, 520], [700, 566], [820, 548],
      [930, 500], [1040, 546], [1150, 492], [1260, 540], [1360, 506], [1460, 552],
    ]

    // the lake, with glints and the sun/moon reflected in it
    let glints = ''
    for (let i = 0; i < 40; i++) {
      const x = rand() * 1440
      const y = 612 + rand() * 46
      glints += `<path d="M${r1(x)} ${r1(y)}h${r1(8 + rand() * 18)}"/>`
    }
    const moonPath = shimmer(1110, 614, 8, 30, 6, 3)
    const sunPath = shimmer(560, 612, 8, 60, 6, 4)

    let village = ''
    village += logCabin(200, 74, 60, winter, bulbs, windows)
    village += aFrame(560, winter, bulbs, windows)
    village += logCabin(1000, 92, 70, winter, bulbs, windows)
    village += logCabin(1170, 70, 56, winter, bulbs, windows)
    // a lamp post and a string of lights down to the water
    village += `<rect x="738" y="600" width="4" height="76" ${fill('timber')}/>`
    village += swag([666, 640], [740, 604], bulbs, 10)
    // a little dock
    village += `<path d="M860 664h130v6H860z" ${fill('timber')}/><path d="M870 670v10M900 670v10M930 670v10M960 670v10" stroke-width="3" ${stroke('timber')}/>`

    return {
      defs: `<linearGradient id="hs-lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--water-2)"/><stop offset="1" style="stop-color:var(--water)"/></linearGradient>`,
      far: mountains(farPeaks, 640, 'far', winter ? 46 : 26, 11),
      near:
        mountains(nearPeaks, 650, 'near', winter ? 18 : 0, 12) +
        `<rect x="0" y="470" width="1440" height="150" fill="url(#hs-mist)"/>`,
      ridge:
        `<g ${fill('tree-2')} opacity=".95">${pineRidge(21, 610, -10, 1460, 0.9)}</g>` +
        `<rect x="0" y="606" width="1440" height="70" fill="url(#hs-lake)"/>` +
        `<g stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".45">${glints}</g>` +
        `<g stroke="#f4f6fa" stroke-width="1.6" stroke-linecap="round" style="opacity:calc(var(--moon) * .45)">${moonPath}</g>` +
        `<g stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" style="opacity:calc(var(--sun) * .55)">${sunPath}</g>` +
        `<path d="M0 668C200 660 420 674 720 666S1200 658 1440 670V760H0Z" ${fill('ground')}/>`,
      village,
      villageFront:
        pine(130, 684, 120, 31, winter) + pine(380, 682, 96, 32, winter) + pine(700, 684, 70, 35, winter) +
        pine(1110, 684, 64, 36, winter) + pine(1290, 686, 110, 34, winter),
      front:
        `<path d="M0 694C180 680 360 704 560 698S940 694 1140 702 1360 688 1440 694V760H0Z" fill="url(#hs-bank)"/>` +
        pine(36, 744, 330, 41, winter) + pine(150, 752, 230, 42, winter) + pine(1296, 752, 250, 43, winter) + pine(1404, 744, 340, 44, winter) +
        `<path d="M-10 732C120 716 260 742 420 736S760 742 940 736 1260 722 1450 734V770H-10Z" ${fill('ground')}/>`,
      spot: [812, 731],
      trail: winter,
    }
  },
}
