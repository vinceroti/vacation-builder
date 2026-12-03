<script setup lang="ts">
/** Hand-drawn margin doodles. Wobbly on purpose. Always decorative. */
import { computed } from 'vue'

const props = withDefaults(defineProps<{ name: string; size?: number }>(), { size: 40 })

const paths: Record<string, { vb: string; d: string; fill?: boolean }> = {
  star: {
    vb: '0 0 40 40',
    d: 'M20.5 4.2c1.3 4.6 2.6 8.6 3.6 11.1 4.1.3 8.4.2 11.6.6-3.2 2.6-6.5 4.8-9.1 7 1.3 3.9 2.6 8 3.4 11.7-3.3-2.4-6.4-4.9-9.6-6.9-3.1 2.2-6.4 4.4-9.7 6.6 1.1-3.8 2.3-7.7 3.5-11.4-3.1-2.3-6.3-4.6-9.3-7.1 3.9-.3 7.9-.2 11.8-.4 1.3-3.6 2.4-7.5 3.8-11.2z',
  },
  heart: {
    vb: '0 0 40 40',
    d: 'M20.3 33.5C13 28.4 5.8 22.6 6.2 15c.3-5.2 5.5-8.4 9.8-6.3 2.2 1 3.4 3 4.2 4.8 1.1-2.2 2.7-4.3 5.2-5.1 4.6-1.4 9.1 2.3 8.5 7.5-.8 7.2-7.6 12.6-13.6 17.6z',
  },
  swirl: {
    vb: '0 0 60 30',
    d: 'M3 22c6-1 10-6 13-11 2-4 1-8-2-7-4 1-3 9 2 12 6 4 13 1 18-4 4-4 8-7 12-4 3 2 2 7-2 7-3 0-4-4-1-6 4-3 10 0 14 4',
  },
  sparkle: {
    vb: '0 0 40 40',
    d: 'M20 5c.6 6 2.4 12 14.5 15C22.4 22.6 20.8 28.6 20 35c-.9-6.6-2.7-12.4-14.6-15C17.4 17 19.3 11.2 20 5zM33 4.5c.3 2 1 3.3 3.5 4-2.4.7-3.2 2-3.5 4-.4-2-1.1-3.3-3.5-4 2.4-.7 3.2-2 3.5-4z',
  },
  arrow: {
    vb: '0 0 60 40',
    d: 'M4 6c10 0 22 4 30 12 5 5 8 10 10 16m0 0c-1-5-1-8 1-12m-1 12c-3-3-7-5-11-5',
  },
  underline: {
    vb: '0 0 300 20',
    d: 'M4 13c30-5 58-8 90-6 22 1 40 5 64 4 34-2 62-9 96-8 18 0 32 3 42 5M40 16c40-3 90-2 140 0',
  },
  holly: {
    vb: '0 0 48 40',
    d: 'M23 22c-4-6-10-9-17-8 2 2 1 4 3 5-2 1-2 3-1 5 6 1 12 0 15-2zm2 0c4-6 10-9 17-8-2 2-1 4-3 5 2 1 2 3 1 5-6 1-12 0-15-2z',
  },
}

const p = computed(() => paths[props.name] ?? paths.star)
const isFilled = computed(() => ['star', 'heart', 'sparkle', 'holly'].includes(props.name))
const ratio = computed(() => {
  const [, , w, h] = p.value.vb.split(' ').map(Number)
  return h / w
})
</script>

<template>
  <svg
    :viewBox="p.vb"
    :width="size"
    :height="size * ratio"
    aria-hidden="true"
    focusable="false"
    class="pointer-events-none shrink-0 overflow-visible"
  >
    <path
      :d="p.d"
      :fill="isFilled ? 'currentColor' : 'none'"
      :fill-opacity="isFilled ? 0.18 : undefined"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <template v-if="name === 'holly'">
      <circle cx="21" cy="22" r="3.2" style="fill: var(--heart)" />
      <circle cx="26.5" cy="23" r="3.2" style="fill: var(--heart)" />
      <circle cx="23.8" cy="18" r="3.2" style="fill: var(--heart)" />
    </template>
  </svg>
</template>
