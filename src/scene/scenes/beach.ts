import { fill, lightsAlong, palm, pts, r1, rng, shimmer, stroke, swag, type Pt } from '../kit.ts'
import type { SceneDef } from '../types.ts'

/** A beach at golden hour: a little beach bar, a row of beach huts, palms and a sailboat. */

const BASE = 676

function beachBar(x: number, w: number, bulbs: Pt[], windows: string[]) {
  const top = BASE - 76
  let out = ''
  // stilts + deck
  out += `<path d="M${x + 8} ${BASE}v-10M${x + w - 8} ${BASE}v-10M${x + w / 2} ${BASE}v-10" stroke-width="5" ${stroke('timber')}/>`
  out += `<rect x="${x - 10}" y="${BASE - 12}" width="${w + 20}" height="6" ${fill('timber')}/>`
  // walls
  out += `<rect x="${x}" y="${top}" width="${w}" height="${64}" ${fill('house')}/>`
  let planks = ''
  for (let px = x + 10; px < x + w; px += 10) planks += `M${px} ${top}V${BASE - 12}`
  out += `<path d="${planks}" stroke-width="1" ${stroke('house-2')}/>`
  // counter + serving hatches
  for (let i = 0; i < 3; i++) {
    const wx = x + 16 + i * ((w - 32) / 3)
    windows.push(`<rect x="${r1(wx)}" y="${top + 14}" width="${r1((w - 32) / 3 - 10)}" height="22" rx="2"/>`)
  }
  out += `<rect x="${x - 4}" y="${top + 38}" width="${w + 8}" height="5" ${fill('timber')}/>`
  // striped awning
  let stripes = ''
  const n = 9
  for (let i = 0; i < n; i++) {
    const sx = x - 6 + ((w + 12) / n) * i
    stripes += `<path d="M${r1(sx)} ${top - 2}h${r1((w + 12) / n)}v12a${r1((w + 12) / n / 2)} 5 0 0 1-${r1((w + 12) / n)} 0z" style="fill:${i % 2 ? '#ffffff' : 'var(--heart)'}"/>`
  }
  out += stripes
  // thatched roof
  const ov = 16
  out += `<polygon points="${pts([[x - ov, top - 2], [x + 22, top - 44], [x + w - 22, top - 44], [x + w + ov, top - 2]])}" ${fill('thatch')}/>`
  let fringe = ''
  for (let fx = x - ov + 3; fx < x + w + ov; fx += 6) fringe += `M${fx} ${top - 4}l-2 8`
  out += `<path d="${fringe}" stroke-width="2" ${stroke('thatch')}/>`
  out += `<path d="M${x - 8} ${top - 14}H${x + w + 8}M${x + 6} ${top - 28}H${x + w - 6}" stroke-width="1.2" ${stroke('timber')} opacity=".25"/>`
  // stools
  for (let i = 0; i < 4; i++) {
    const sx = x + 22 + i * ((w - 40) / 3)
    out += `<path d="M${r1(sx)} ${BASE - 12}v-14M${r1(sx - 6)} ${BASE - 26}h12" stroke-width="3" ${stroke('timber')}/>`
  }
  bulbs.push(...lightsAlong([x - ov + 4, top + 1], [x + w + ov - 4, top + 1], 12))
  return out
}

function hut(x: number, colour: string, bulbs: Pt[], windows: string[]) {
  const w = 52
  const h = 60
  const top = BASE - h - 8
  const apex: Pt = [x + w / 2, top - 26]
  let out = `<path d="M${x + 6} ${BASE}v-9M${x + w - 6} ${BASE}v-9" stroke-width="4" ${stroke('timber')}/>`
  out += `<rect x="${x}" y="${top}" width="${w}" height="${h}" style="fill:${colour}"/>`
  let boards = ''
  for (let bx = x + 8; bx < x + w; bx += 8) boards += `M${bx} ${top}V${top + h}`
  out += `<path d="${boards}" stroke="#000" stroke-opacity=".08" stroke-width="1.2"/>`
  out += `<polygon points="${pts([[x - 5, top + 2], apex, [x + w + 5, top + 2]])}" ${fill('house')}/>`
  out += `<path d="M${x - 5} ${top + 2}L${apex[0]} ${apex[1]}L${x + w + 5} ${top + 2}" fill="none" stroke-width="3" ${stroke('timber')}/>`
  windows.push(`<circle cx="${apex[0]}" cy="${top - 8}" r="5"/>`)
  out += `<rect x="${x + 15}" y="${top + 18}" width="22" height="${h - 18}" rx="2" ${fill('house')}/>`
  out += `<rect x="${x - 4}" y="${BASE - 10}" width="${w + 8}" height="4" ${fill('timber')}/>`
  bulbs.push(...lightsAlong([x - 3, top + 1], apex, 10))
  bulbs.push(...lightsAlong(apex, [x + w + 3, top + 1], 10).slice(1))
  return out
}

function umbrella(x: number, base: number) {
  let out = `<path d="M${x} ${base}l6 -86" stroke-width="3" ${stroke('timber')}/>`
  const cx = x + 6
  const cy = base - 86
  const r = 46
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (Math.PI / 6) * i
    const a1 = a0 + Math.PI / 6
    out += `<path d="M${cx} ${cy - 10}L${r1(cx + Math.cos(a0) * r)} ${r1(cy + 8 + Math.sin(a0) * 18)}Q${r1(cx + Math.cos((a0 + a1) / 2) * r * 1.02)} ${r1(cy + 14 + Math.sin((a0 + a1) / 2) * 18)} ${r1(cx + Math.cos(a1) * r)} ${r1(cy + 8 + Math.sin(a1) * 18)}Z" style="fill:${i % 2 ? '#ffffff' : 'var(--heart)'}"/>`
  }
  // towel
  out += `<path d="M${x - 40} ${base + 6}l70 -4 6 10 -70 4z" style="fill:var(--glow)" opacity=".9"/>`
  out += `<path d="M${x - 30} ${base + 5.4}l6 10M${x - 18} ${base + 4.7}l6 10" stroke="#fff" stroke-width="2.4" opacity=".8"/>`
  return out
}

export const beach: SceneDef = {
  id: 'beach',
  label: 'Beach',
  seasons: ['summer'],
  tapWhat: 'the beach huts',
  colors: (_season, dark) =>
    dark
      ? {
          'sky-top': '#121c33', 'sky-mid': '#1c2a4a', 'sky-low': '#2b3b60',
          far: '#2a3a5c', near: '#202e4c',
          water: '#1b2b4d', 'water-2': '#2a3f68',
          ground: '#6c7186', 'ground-shade': '#555a6e', cap: '#6c7186', 'cap-shade': '#555a6e',
          tree: '#0e1f1a', 'tree-2': '#15302a',
          house: '#3a3f55', 'house-2': '#30354a', timber: '#1d1a22', thatch: '#3f3d4d',
        }
      : {
          'sky-top': '#6fa7d8', 'sky-mid': '#a6cdec', 'sky-low': '#e4f1f9',
          far: '#93b3cc', near: '#7aa2bf',
          water: '#3f86bf', 'water-2': '#7fbbe0',
          ground: '#ece6da', 'ground-shade': '#d8cfbf', cap: '#ece6da', 'cap-shade': '#d8cfbf',
          tree: '#2f6b55', 'tree-2': '#3f8a6b',
          house: '#f4f6f8', 'house-2': '#dfe5ea', timber: '#5e4c40', thatch: '#c9b48e',
        },
  render({ bulbs, windows }) {
    const rand = rng(9)
    let glints = ''
    for (let i = 0; i < 60; i++) {
      const x = rand() * 1440
      const y = 590 + rand() * 70
      glints += `<path d="M${r1(x)} ${r1(y)}h${r1(6 + rand() * (y - 570) * 0.3)}"/>`
    }
    const sunPath = shimmer(1000, 590, 14, 70, 5, 4)
    const moonPath = shimmer(1270, 590, 14, 36, 5, 5)

    let village = beachBar(410, 180, bulbs, windows)
    const tones = ['var(--heart)', 'var(--glow)', 'var(--brand-300)', 'var(--heart-300)']
    for (let i = 0; i < 4; i++) village += hut(916 + i * 66, tones[i], bulbs, windows)
    village += `<path d="M712 676V598" stroke-width="4" ${stroke('timber')}/>`
    village += swag([606, 602], [712, 600], bulbs, 12)

    return {
      defs: `<linearGradient id="hs-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--water-2)"/><stop offset="1" style="stop-color:var(--water)"/></linearGradient>`,
      sun: { x: 1000, y: 440, r: 250 },
      moon: [1270, 150],
      far:
        `<path d="M-20 586C40 560 110 520 190 512S320 540 380 566 440 586 460 586Z" ${fill('far')}/>` +
        `<path d="M1130 586C1170 570 1210 548 1260 546S1350 566 1400 584Z" ${fill('far')}/>`,
      near:
        `<rect x="0" y="584" width="1440" height="110" fill="url(#hs-sea)"/>` +
        `<path d="M0 584H1440" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>` +
        `<g stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5">${glints}</g>` +
        `<g stroke="#fff" stroke-width="3" stroke-linecap="round" style="opacity:calc(var(--sun) * .6)">${sunPath}</g>` +
        `<g stroke="#f4f6fa" stroke-width="2.4" stroke-linecap="round" style="opacity:calc(var(--moon) * .7)">${moonPath}</g>` +
        // sailboat
        `<g transform="translate(760 562)"><path d="M-18 16h36l-6 7h-24z" ${fill('timber')}/><path d="M0 14V-26L16 12z" fill="#fff"/><path d="M-2 14V-18L-16 12z" fill="#fff" opacity=".85"/></g>`,
      ridge:
        `<path d="M0 650C160 640 330 660 520 652S900 640 1100 650 1340 644 1440 650V760H0Z" fill="#fff" opacity=".55"/>` +
        `<path d="M0 658C200 650 420 668 720 660S1200 650 1440 662V760H0Z" ${fill('ground-shade')}/>` +
        `<path d="M0 666C200 660 420 674 720 668S1200 660 1440 670V760H0Z" ${fill('ground')}/>`,
      village,
      villageFront: palm(300, 690, 190, 26) + umbrella(1300, 694) + palm(1340, 694, 168, -22),
      front:
        `<path d="M0 694C180 682 360 704 560 698S940 694 1140 702 1360 690 1440 694V760H0Z" fill="url(#hs-bank)"/>` +
        `<path d="M-10 732C120 718 260 742 420 736S760 742 940 736 1260 724 1450 734V770H-10Z" ${fill('ground')}/>` +
        // shells + a starfish
        `<g ${fill('ground-shade')}><path d="M560 744a6 5 0 0 1 12 0z"/><path d="M1010 748a5 4 0 0 1 10 0z"/></g>` +
        `<path d="M300 742l2.4 5 5.6.6-4.2 3.6 1.4 5.4-5.2-2.8-5 3 1-5.6-4.2-3.6 5.6-.8z" style="fill:var(--heart-300)"/>`,
      overlay: palm(30, 776, 330, 60) + palm(1420, 776, 300, -64),
      spot: [812, 731],
      trail: true,
    }
  },
}
