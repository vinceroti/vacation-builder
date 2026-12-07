<script setup lang="ts">
/**
 * One consistent hand-drawn icon family: 24px grid, 1.6 stroke, round joins.
 * Decorative by default; pass `label` to expose it to assistive tech.
 */
import { computed } from 'vue'

const props = withDefaults(defineProps<{ name: string; size?: number | string; label?: string }>(), {
  size: 24,
})

const paths: Record<string, string> = {
  cabin:
    '<path d="M2.5 11.5 12 4l9.5 7.5"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/><path d="M16 7V4h2v4.5"/><path d="M5 13h3.5M15.5 13H19M5 16.5h3.5M15.5 16.5H19"/>',
  sunset:
    '<path d="M2.5 17.5h19"/><path d="M6 17.5a6 6 0 0 1 12 0"/><path d="M12 5.5v3M4.6 10.1l2 2M19.4 10.1l-2 2M7 21h10"/>',
  lights:
    '<path d="M2 5c3 4 6.5 5 10 5s7-1 10-5"/><path d="M5.5 8.2v1.3M10 9.8v1.3M14 9.8v1.3M18.5 8.2v1.3"/><rect x="4.3" y="9.5" width="2.4" height="3.8" rx="1.2"/><rect x="8.8" y="11.1" width="2.4" height="3.8" rx="1.2"/><rect x="12.8" y="11.1" width="2.4" height="3.8" rx="1.2"/><rect x="17.3" y="9.5" width="2.4" height="3.8" rx="1.2"/>',
  carolers:
    '<path d="M9 18V6.5l10-2.5v12"/><path d="M9 10l10-2.5"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  dinner:
    '<circle cx="12" cy="12" r="4.5"/><path d="M3.5 3.5v5a2 2 0 0 0 2 2v10M5.5 3.5v4.5M7.5 3.5v5a2 2 0 0 1-2 2"/><path d="M20.5 3.5c-1.6 1-2.2 3.4-2.2 6.5h2.2v10.5"/>',
  coffee:
    '<path d="M4 9h12.5v5a5 5 0 0 1-5 5h-2.5a5 5 0 0 1-5-5z"/><path d="M16.5 10.5h1.5a2.5 2.5 0 0 1 0 5h-1.5"/><path d="M8 3c-1 1 1 2 0 3.5M12 3c-1 1 1 2 0 3.5"/><path d="M3 21.5h15"/>',
  gingerbread:
    '<path d="M3.5 11.5 12 4l8.5 7.5"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-3.5a2 2 0 0 1 4 0V20"/><path d="M6.3 12.6l1.45-1 1.45 1 1.45-1 1.45 1 1.45-1 1.45 1 1.45-1 1.45 1"/>',
  sleigh:
    '<path d="M2 18.5h14.5c2.2 0 3.8-1.2 4.5-3.2"/><path d="M4.5 15.5V9h3.2l2 3.2h6.1l1.2-3.7h2.2L18 15.5z"/><path d="M7 15.5v3M15.5 15.5v3"/><path d="M8 6.2l.5-1.7M11 6.2l.6-1.7"/>',
  krampus:
    '<path d="M7.2 9.5C4.8 8 4.3 5.2 6 3c.2 2 1 3 2.5 3.6M16.8 9.5C19.2 8 19.7 5.2 18 3c-.2 2-1 3-2.5 3.6"/><path d="M6.5 10c0 6 2.5 10.5 5.5 10.5s5.5-4.5 5.5-10.5c-2.2-1.7-8.8-1.7-11 0z"/><path d="M9 13.5l1.5.6M15 13.5l-1.5.6"/><path d="M10 17.2l1 .6 1-.6 1 .6 1-.6"/>',
  concert:
    '<path d="M12 3.5v1.2"/><path d="M6.5 16V11a5.5 5.5 0 0 1 11 0v5l1.5 2H5z"/><path d="M10 20.5a2 2 0 0 0 4 0"/><path d="M20 4.5l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5zM3.5 6l.4 1 1 .4-1 .4-.4 1-.4-1-1-.4 1-.4z"/>',
  mug:
    '<path d="M5 8h11v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8.5 3.5c-.8.8.8 1.7 0 2.5M12.5 3.5c-.8.8.8 1.7 0 2.5"/><path d="M10.5 11.3l.7 1.4 1.5.2-1.1 1 .3 1.5-1.4-.7-1.4.7.3-1.5-1.1-1 1.5-.2z"/>',
  games:
    '<rect x="3" y="6" width="12.5" height="12.5" rx="2.5"/><path d="M15.5 9.2l2.9-.9a2 2 0 0 1 2.5 1.3l1.6 5.3a2 2 0 0 1-1.3 2.5l-5.7 1.7"/><circle cx="6.5" cy="9.5" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="15" r=".9" fill="currentColor" stroke="none"/><circle cx="9.25" cy="12.25" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="9.5" r=".9" fill="currentColor" stroke="none"/><circle cx="6.5" cy="15" r=".9" fill="currentColor" stroke="none"/>',
  suitcase:
    '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M7.5 7v13M16.5 7v13"/>',
  car:
    '<path d="M19 17h1a1 1 0 0 0 1-1v-3l-2-5a2 2 0 0 0-1.9-1.3H6.9A2 2 0 0 0 5 8l-2 5v3a1 1 0 0 0 1 1h1"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/><path d="M9.5 17h5M3.5 12.5h17"/><path d="M12 1.8 9.8 5.2h4.4z"/>',
  snowflake:
    '<path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5"/><path d="M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5M4.4 10.4l3.4.9-.9 3.4M19.6 13.6l-3.4-.9.9-3.4M4.4 13.6l3.4-.9-.9-3.4M19.6 10.4l-3.4.9.9 3.4"/>',
  beer:
    '<path d="M5 8h10v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M15 10.5h2a2.5 2.5 0 0 1 2.5 2.5v1.5A2.5 2.5 0 0 1 17 17h-2"/><path d="M5 8.5a2.5 2.5 0 0 1 1-4.6A3 3 0 0 1 10.5 3a3 3 0 0 1 4.3 1.7A2 2 0 0 1 15 8.5"/><path d="M8.5 11.5v6M11.5 11.5v6"/>',
  reindeer:
    '<path d="M9 9.5C7 8.5 5.5 7 5.5 4.5M5.5 6.5 3.5 5.5M7 8l-.5-2.2M15 9.5c2-1 3.5-2.5 3.5-5M18.5 6.5l2-1M17 8l.5-2.2"/><path d="M8 11.5c0-1.5 1.8-2.5 4-2.5s4 1 4 2.5v2.5c0 3.5-2 6.5-4 6.5s-4-3-4-6.5z"/><path d="M8 11.5 5.5 12M16 11.5l2.5.5"/><circle cx="10.3" cy="13" r=".7" fill="currentColor" stroke="none"/><circle cx="13.7" cy="13" r=".7" fill="currentColor" stroke="none"/><circle cx="12" cy="18.2" r="1.6" stroke="none" style="fill:var(--heart)"/>',
  mistletoe:
    '<path d="M12 2.5v5"/><path d="M12 7.5c-1.5 2.5-4 3.5-7 3.2.6-3 3.3-4.6 7-3.2zM12 7.5c1.5 2.5 4 3.5 7 3.2-.6-3-3.3-4.6-7-3.2z"/><path d="M12 7.5c-2 2.8-2.3 5.6-1 8.5 2-1.8 2.8-4.7 1-8.5zM12 7.5c2 2.8 2.3 5.6 1 8.5"/><circle cx="10.4" cy="18.6" r="1.4"/><circle cx="13.6" cy="18.6" r="1.4"/><circle cx="12" cy="20.8" r="1.4"/>',
  mugs:
    '<path d="M2.5 10h8v6.5a3 3 0 0 1-3 3h-2a3 3 0 0 1-3-3z" transform="rotate(-8 6.5 15)"/><path d="M13.5 10h8v6.5a3 3 0 0 1-3 3h-2a3 3 0 0 1-3-3z" transform="rotate(8 17.5 15)"/><path d="M12 7.6c-.8-1-2.6-.6-2.4.8.2 1 1.6 1.8 2.4 2.4.8-.6 2.2-1.4 2.4-2.4.2-1.4-1.6-1.8-2.4-.8z" style="fill:var(--heart);stroke:var(--heart)"/><path d="M5 6.5c-.6-.7.6-1.4 0-2.2M19 6.5c-.6-.7.6-1.4 0-2.2"/>',
  ski:
    '<path d="M4 20.5l16-5"/><path d="M6.5 17.5l3.5-7 3 2 3.5-2.5"/><circle cx="16" cy="5.5" r="1.8"/><path d="M10 10.5l2.5-3.2 3.3.8M13 12.5l-1.5 4.5"/><path d="M3 9l7 6"/>',
  train:
    '<rect x="5" y="3.5" width="14" height="13" rx="3"/><path d="M5 10h14M9 20l-1.5 1.5M15 20l1.5 1.5M8 16.5 7 20h10l-1-3.5"/><circle cx="8.5" cy="13.3" r=".9" fill="currentColor" stroke="none"/><circle cx="15.5" cy="13.3" r=".9" fill="currentColor" stroke="none"/>',
  ramen:
    '<path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z"/><path d="M8 20h8"/><path d="M15 3.5 10 11M19 4.5l-7 6.5"/><path d="M7 11.5c0-1.5 1.3-1.5 1.3-3M10.5 11.5c0-1.5 1.3-1.5 1.3-3"/>',
  heart:
    '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  lookout:
    '<path d="M2 19.5 8 10l3.5 5 2.5-3.5 6 8z"/><path d="M6.6 12.2 8 13.3l1.3-1.5"/><circle cx="17.5" cy="6" r="2.5"/><path d="M17.5 1.8v.7M21.7 6h-.7M14 6h-.7M20.5 3l-.5.5M14.5 3l.5.5"/>',
  pup:
    '<path d="M7.5 9.5 4 3.5l5.5 3.2M16.5 9.5 20 3.5l-5.5 3.2"/><path d="M6.5 12.5a5.5 5.5 0 0 1 11 0c0 4-2.5 7-5.5 7s-5.5-3-5.5-7z"/><circle cx="9.7" cy="12.3" r=".9" fill="currentColor" stroke="none"/><circle cx="14.3" cy="12.3" r=".9" fill="currentColor" stroke="none"/><path d="M12 15.4v1.2M10.6 17c.8.6 2 .6 2.8 0"/><circle cx="12" cy="15" r=".8" fill="currentColor" stroke="none"/>',
  paw:
    '<ellipse cx="12" cy="16" rx="4.2" ry="3.6"/><ellipse cx="6.2" cy="10.8" rx="1.8" ry="2.3"/><ellipse cx="9.6" cy="7" rx="1.8" ry="2.4"/><ellipse cx="14.4" cy="7" rx="1.8" ry="2.4"/><ellipse cx="17.8" cy="10.8" rx="1.8" ry="2.3"/>',
  calendar:
    '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h2M14 14h2M8 17h2"/>',
  'cloud-snow':
    '<path d="M7 15.5a4.5 4.5 0 1 1 1.2-8.8A5.5 5.5 0 0 1 18.5 9a3.3 3.3 0 0 1-.5 6.5"/><path d="M8.5 18.5h.01M12 20.5h.01M15.5 18.5h.01M12 16.5h.01" stroke-width="2.4"/>',
  parking:
    '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><path d="M9.5 17V7.5h3.5a3 3 0 0 1 0 6H9.5"/>',
  mountain:
    '<path d="M2 20 9 7.5l4 6.5 2.5-3.5L22 20z"/><path d="M6.8 11.5 9 13l1.8-2.6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.4"/>',
  shuttle:
    '<rect x="4" y="3.5" width="16" height="14" rx="3"/><path d="M4 11h16M8 21v-3.5M16 21v-3.5"/><path d="M7.5 14.5h.01M16.5 14.5h.01" stroke-width="2.4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  'chev-left': '<path d="M15 5l-7 7 7 7"/>',
  'chev-right': '<path d="M9 5l7 7-7 7"/>',
  'arrow-down': '<path d="M12 4v16M6 14l6 6 6-6"/>',
  plane:
    '<path d="M10.5 13.5 3 11l1.4-1.4 8.1.4 4.3-4.3a1.9 1.9 0 0 1 2.7 2.7L15.2 12.7l.4 8.1-1.4 1.4-2.5-7.5"/><path d="M10.5 13.5l-3 3H5l-1 1 3 1 1 3 1-1v-2.5l3-3"/>',
  beach:
    '<path d="M12.5 10.5 8 21"/><path d="M4 9.5a9 9 0 0 1 16.6-.3c-2-.9-3.9-.6-5.4.7-1.6-1.5-4.2-1.8-6-.4-1.6-.8-3.6-.8-5.2 0z"/><path d="M2.5 21h19"/><path d="M15.5 17.5c1.2-.8 2.4-.8 3.6 0"/>',
  wine:
    '<path d="M7.5 3h9l-.4 4.6a4.6 4.6 0 0 1-9.2 0z"/><path d="M12 12.2V20M8.5 21h7"/><path d="M7.4 6.5h9.2"/>',
  camera:
    '<path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2.6l1.5-2.2h6.8L16.9 7h2.6A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/><circle cx="12" cy="12.8" r="3.6"/><path d="M17.5 9.8h.5"/>',
  map:
    '<path d="M3 6.5 8.5 4l7 2.5L21 4v13.5L15.5 20l-7-2.5L3 20z"/><path d="M8.5 4v13.5M15.5 6.5V20"/>',
  hike:
    '<path d="M3 20.5 9 9l3.5 5 2.5-3.5 6 10z"/><circle cx="17" cy="5.5" r="2"/><path d="M7 14.5l2 1.2 1.5-1.4"/>',
  swim:
    '<path d="M2.5 17c1.6 1.3 3.2 1.3 4.8 0s3.2-1.3 4.7 0 3.2 1.3 4.8 0 3.2-1.3 4.7 0"/><path d="M2.5 21c1.6 1.3 3.2 1.3 4.8 0s3.2-1.3 4.7 0 3.2 1.3 4.8 0 3.2-1.3 4.7 0"/><circle cx="16.5" cy="6.5" r="2"/><path d="M5.5 13.5l4.5-4 3 2.5 3.5-2"/>',
  museum:
    '<path d="M3 9.5 12 4l9 5.5z"/><path d="M5 10.5v7M9.5 10.5v7M14.5 10.5v7M19 10.5v7"/><path d="M3.5 20h17M4.5 17.5h15"/>',
  shopping:
    '<path d="M5 8h14l-1 12.5H6z"/><path d="M9 10.5V6.5a3 3 0 0 1 6 0v4"/>',
  bike:
    '<circle cx="6" cy="16.5" r="3.5"/><circle cx="18" cy="16.5" r="3.5"/><path d="M6 16.5 9.5 9h6l2.5 7.5M9.5 9 12.5 16.5 15.5 9M8.5 6.5h3M15 6.5h2.5l-2 2.5"/>',
  boat:
    '<path d="M3 15.5h18l-2.6 4H5.6z"/><path d="M12 3.5v12M12 4.5 18.5 13H12M12 6.5 7 13h5"/><path d="M2.5 21.5c1.6 1 3.2 1 4.8 0s3.2-1 4.7 0 3.2 1 4.8 0 3.2-1 4.7 0"/>',
  ticket:
    '<path d="M3 8a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2.2a2 2 0 0 0 0 3.6V16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2.2a2 2 0 0 0 0-3.6z"/><path d="M14.5 7v10" stroke-dasharray="1.6 1.8"/>',
  spa:
    '<path d="M12 20c-4.5 0-8-2.6-8.5-6.5 3 0 6 1.4 8.5 4.2 2.5-2.8 5.5-4.2 8.5-4.2-.5 3.9-4 6.5-8.5 6.5z"/><path d="M12 17.7c-2.2-2.3-2.8-6.6 0-10.7 2.8 4.1 2.2 8.4 0 10.7z"/><path d="M8.4 13c-1.3-2.2-1.3-4.7 0-7.1 1.2 1 2 2.2 2.4 3.6M15.6 13c1.3-2.2 1.3-4.7 0-7.1-1.2 1-2 2.2-2.4 3.6"/>',
  icecream:
    '<path d="M8 12 12 21.5 16 12"/><path d="M7.5 12a4.5 4.5 0 1 1 9 0z"/><path d="M9.5 6.2a3 3 0 0 1 5 0"/><path d="M9.3 15h5.4"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
}

const svg = computed(() => paths[props.name] ?? paths.snowflake)
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
    class="shrink-0"
    v-html="svg"
  />
</template>
