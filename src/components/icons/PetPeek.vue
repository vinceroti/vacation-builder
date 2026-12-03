<script setup lang="ts">
/** The trip's pet (from trip.config.ts) peeking over the edge of whatever it's placed on. */
import { computed } from 'vue'
import { pet } from '../../lib/trip'

const props = withDefaults(defineProps<{ size?: number; sweater?: boolean }>(), { size: 72, sweater: false })
const cat = computed(() => pet?.kind === 'cat')
const fur = computed(() => pet?.fur ?? (cat.value ? '#e0a25e' : '#8a5c34'))
const showSweater = computed(() => props.sweater && pet?.sweater !== false)
</script>

<template>
  <svg
    v-if="pet"
    :width="size"
    :height="size * 0.7"
    viewBox="0 0 80 56"
    class="pointer-events-none overflow-visible"
    aria-hidden="true"
    focusable="false"
  >
    <g class="peek-bob">
      <!-- ears -->
      <template v-if="cat">
        <path class="peek-ear-l" d="M22 26 17 4l17 11z" :fill="fur" />
        <path d="M22 21 19.5 9l8 6z" fill="#f2a5b0" />
        <path class="peek-ear-r" d="M58 26 63 4 46 15z" :fill="fur" />
        <path d="M58 21l2.5-12-8 6z" fill="#f2a5b0" />
      </template>
      <template v-else>
        <path class="peek-ear-l" d="M22 24 9 2l20 12z" :fill="fur" />
        <path d="M21 20 13 7l11 8z" fill="#f2a5b0" />
        <path class="peek-ear-r" d="M58 24 71 2 51 14z" :fill="fur" />
        <path d="M59 20l8-13-11 8z" fill="#f2a5b0" />
      </template>
      <!-- head -->
      <ellipse cx="40" cy="32" rx="21" ry="19" :fill="fur" />
      <path
        v-if="pet?.stripes"
        d="M27 20l3 8M33 16l1.5 8M46 16l-1.5 8M53 20l-3 8M24 30l4 3M56 30l-4 3"
        stroke="#2a1a10"
        stroke-width="2"
        stroke-linecap="round"
        opacity=".55"
      />
      <!-- muzzle -->
      <ellipse v-if="!cat" cx="40" cy="41" rx="10" ry="7.5" fill="#000" opacity=".28" />
      <ellipse v-else cx="40" cy="41" rx="9" ry="6" fill="#fff" opacity=".35" />
      <!-- eyes -->
      <template v-if="cat">
        <ellipse cx="31.5" cy="31" rx="3.6" ry="4.4" fill="#1f1a1a" />
        <ellipse cx="48.5" cy="31" rx="3.6" ry="4.4" fill="#1f1a1a" />
      </template>
      <template v-else>
        <circle cx="31.5" cy="31" r="4" fill="#1f1a1a" />
        <circle cx="48.5" cy="31" r="4" fill="#1f1a1a" />
      </template>
      <circle cx="32.8" cy="29.6" r="1.4" fill="#fff" />
      <circle cx="49.8" cy="29.6" r="1.4" fill="#fff" />
      <!-- blush -->
      <ellipse cx="25.5" cy="38" rx="3.4" ry="2" fill="#f08a9a" opacity=".55" />
      <ellipse cx="54.5" cy="38" rx="3.4" ry="2" fill="#f08a9a" opacity=".55" />
      <!-- nose + mouth -->
      <template v-if="cat">
        <path d="M37.6 37.4h4.8L40 40z" fill="#e57b8c" />
        <path d="M40 40v1.6M37 43c1.4 1 2.4.8 3-1.4.6 2.2 1.6 2.4 3 1.4" stroke="#1f1a1a" stroke-width="1.1" fill="none" stroke-linecap="round" />
        <path d="M30 40l-12-2M30 42.5l-12 1.5M50 40l12-2M50 42.5l12 1.5" stroke="#fff" stroke-opacity=".8" stroke-width=".9" />
      </template>
      <template v-else>
        <ellipse cx="40" cy="38.2" rx="3.2" ry="2.3" fill="#1f1a1a" />
        <path d="M40 40.5v2.2M36.5 43.5c1.4 1.3 2.6 1.3 3.5-.6.9 1.9 2.1 1.9 3.5.6" stroke="#1f1a1a" stroke-width="1.2" fill="none" stroke-linecap="round" />
        <path d="M40 45.2c0 2.6 2.8 2.6 2.8 0" fill="#f08a9a" />
      </template>
      <!-- sweater collar -->
      <path v-if="showSweater" d="M24 50c5-3 11-4.5 16-4.5S51 47 56 50v6H24z" style="fill: var(--heart)" />
      <path v-if="showSweater" d="M25 51.5c5-2.6 10.5-3.8 15-3.8s10 1.2 15 3.8" stroke="#f7f7f4" stroke-width="1.4" fill="none" />
    </g>
    <!-- paws over the edge -->
    <ellipse cx="25" cy="53" rx="6.5" ry="4" :fill="fur" />
    <ellipse cx="55" cy="53" rx="6.5" ry="4" :fill="fur" />
    <path d="M22.5 52v2.5M25 51.8v2.8M27.5 52v2.5M52.5 52v2.5M55 51.8v2.8M57.5 52v2.5" stroke="#2a1a10" stroke-width=".9" stroke-linecap="round" opacity=".6" />
  </svg>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .peek-bob {
    animation: bob 4.5s ease-in-out infinite;
  }
  .peek-ear-l,
  .peek-ear-r {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: twitch 6s ease-in-out infinite;
  }
  .peek-ear-r {
    animation-delay: 0.25s;
  }
}
@keyframes bob {
  0%, 100% { transform: translateY(2px); }
  50% { transform: translateY(-1.5px); }
}
@keyframes twitch {
  0%, 90%, 100% { rotate: 0deg; }
  93% { rotate: -9deg; }
  96% { rotate: 5deg; }
}
</style>
