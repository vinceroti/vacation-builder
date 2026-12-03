<script setup lang="ts">
import { computed, defineAsyncComponent, ref } from 'vue'
import { photos } from '../composables/usePhotos'
import { copy, days, pet, t } from '../lib/trip'
import SnowCap from './SnowCap.vue'
import PetPeek from './icons/PetPeek.vue'

const Lightbox = defineAsyncComponent(() => import('./Lightbox.vue'))

const filter = ref<string>('All')
const daysPresent = computed(() => days.map((d) => d.short).filter((d) => photos.some((p) => p.day === d)))
const shown = computed(() => (filter.value === 'All' ? photos : photos.filter((p) => p.day === filter.value)))
const open = ref<number | null>(null)
const loaded = ref(new Set<string>())
const onLoad = (src: string) => {
  loaded.value = new Set(loaded.value).add(src)
}
</script>

<template>
  <section id="photos" class="wintry-bg relative py-20 sm:py-24" aria-labelledby="photos-title">
    <SnowCap color="var(--page-alt)" />
    <div class="wrap">
      <div class="mx-auto max-w-2xl text-center" data-reveal>
        <p class="eyebrow">Our memories</p>
        <h2 id="photos-title" class="section-title mt-2">{{ copy.galleryTitle }}</h2>
      </div>

      <!-- Empty state -->
      <figure v-if="!photos.length" class="relative mx-auto mt-20 max-w-xl" data-reveal>
        <PetPeek v-if="pet" :size="84" class="absolute bottom-[calc(100%-6px)] left-[14%]" />
        <svg viewBox="0 0 480 340" class="h-auto w-full" role="img" aria-labelledby="empty-cap">
          <defs>
            <linearGradient id="ef-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style="stop-color: var(--sky-top)" />
              <stop offset="1" style="stop-color: var(--sky-low)" />
            </linearGradient>
          </defs>
          <!-- frame -->
          <rect x="14" y="14" width="452" height="312" rx="18" style="fill: var(--timber)" />
          <rect x="30" y="30" width="420" height="280" rx="8" fill="url(#ef-sky)" />
          <!-- hills + pines -->
          <path d="M30 238C110 212 190 226 260 214S380 196 450 214V310H30Z" style="fill: var(--ground-shade)" />
          <path d="M30 260C120 242 220 256 300 246S410 236 450 248V310H30Z" style="fill: var(--ground)" />
          <g style="fill: var(--tree)">
            <path d="M84 250 64 250 74 222 66 222 74 202 69 202 76 184 83 202 78 202 86 222 78 222Z" transform="translate(4 0)" />
            <path d="M398 244 372 244 384 210 375 210 384 186 378 186 388 162 398 186 392 186 401 210 392 210Z" />
            <path d="M424 250 410 250 417 230 412 230 418 214 424 230 419 230Z" />
          </g>
          <g v-if="t.season === 'winter'" style="fill: var(--ground)">
            <path d="M80 184 74 199 80 197 86 199Z" />
            <path d="M388 162 380 182 388 179 396 182Z" />
          </g>
          <!-- snow piled on the frame -->
          <path
            v-if="t.season === 'winter'"
            d="M10 22C10 10 26 6 44 8S90 2 120 6 190 0 230 5 300 -1 340 5 410 2 440 6 470 10 470 22V30H10Z"
            style="fill: var(--ground)"
          />
          <!-- string lights across the top -->
          <path d="M40 40Q240 92 440 40" fill="none" stroke="#1d1a22" stroke-width="1.2" opacity=".5" />
          <g style="fill: var(--glow)">
            <circle cx="80" cy="52" r="4" /><circle cx="130" cy="61" r="4" /><circle cx="185" cy="66" r="4" style="fill: var(--heart)" />
            <circle cx="240" cy="67" r="4" /><circle cx="295" cy="66" r="4" /><circle cx="350" cy="61" r="4" style="fill: var(--heart)" />
            <circle cx="400" cy="52" r="4" />
          </g>
          <!-- flakes -->
          <g v-if="t.season === 'winter'" fill="#fff" opacity=".9">
            <circle cx="120" cy="110" r="2.5" /><circle cx="220" cy="140" r="2" /><circle cx="330" cy="120" r="3" />
            <circle cx="270" cy="96" r="1.8" /><circle cx="160" cy="170" r="1.6" /><circle cx="360" cy="168" r="2" />
            <circle cx="70" cy="140" r="1.8" /><circle cx="420" cy="110" r="2" />
          </g>
          <text
            x="240"
            y="168"
            text-anchor="middle"
            font-family="DM Serif Display, Georgia, serif"
            font-size="28"
            style="fill: var(--ink)"
          >
            Photos coming
          </text>
          <text
            x="240"
            y="200"
            text-anchor="middle"
            font-family="DM Serif Display, Georgia, serif"
            font-size="28"
            style="fill: var(--ink)"
          >
            after the trip
          </text>
        </svg>
        <figcaption id="empty-cap" class="sr-only">Photos coming after the trip.</figcaption>
      </figure>

      <template v-else>
        <div
          v-if="daysPresent.length"
          class="mt-8 flex flex-wrap justify-center gap-2"
          role="group"
          aria-label="Filter photos by day"
        >
          <button
            v-for="d in ['All', ...daysPresent] as const"
            :key="d"
            type="button"
            class="tap rounded-full border px-5 text-sm font-semibold transition-colors"
            :class="
              filter === d
                ? 'border-brand bg-brand text-snow dark:border-glow dark:bg-glow dark:text-night-900'
                : 'border-line bg-card text-ink hover:bg-card-strong'
            "
            :aria-pressed="filter === d"
            @click="filter = d"
          >
            {{ d }}
          </button>
        </div>

        <ul class="mt-10 columns-1 gap-4 xs:columns-2 lg:columns-3" role="list">
          <li v-for="(p, i) in shown" :key="p.name" class="mb-4 break-inside-avoid">
            <figure>
              <button
                type="button"
                class="group relative block w-full overflow-hidden rounded-2xl bg-line shadow-sm"
                :style="{
                  aspectRatio: `${p.w} / ${p.h}`,
                  backgroundImage: p.blur ? `url(${p.blur})` : undefined,
                  backgroundSize: 'cover',
                }"
                :aria-label="`Open photo: ${p.alt}`"
                @click="open = i"
              >
                <img
                  :src="p.thumb"
                  :alt="p.alt"
                  :width="p.w"
                  :height="p.h"
                  loading="lazy"
                  decoding="async"
                  class="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                  :class="loaded.has(p.thumb) ? 'opacity-100 blur-0' : 'opacity-0 blur-md'"
                  @load="onLoad(p.thumb)"
                />
              </button>
              <figcaption v-if="p.caption" class="mt-2 px-1 text-sm text-ink-soft">
                <span v-if="p.day" class="mr-1.5 font-semibold text-accent-ink">{{ p.day }}</span>{{ p.caption }}
              </figcaption>
            </figure>
          </li>
        </ul>
      </template>
    </div>

    <Lightbox v-if="open !== null" v-model:index="open" :photos="shown" @close="open = null" />
  </section>
</template>
