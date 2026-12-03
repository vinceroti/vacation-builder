<script setup lang="ts">
import { computed, defineAsyncComponent, ref } from 'vue'
import { memoryPhotos, petPhotos, usPhotos, type Photo } from '../composables/usePhotos'
import { copy, pet, t } from '../lib/trip'
import Doodle from './icons/Doodle.vue'
import PetPeek from './icons/PetPeek.vue'
import SnowCap from './SnowCap.vue'

const Lightbox = defineAsyncComponent(() => import('./Lightbox.vue'))

/** Which wall the lightbox is showing, and where in it. */
const open = ref<{ wall: 'us' | 'pet'; index: number } | null>(null)
const lightboxPhotos = computed<Photo[]>(() => (open.value?.wall === 'pet' ? petPhotos : usPhotos))
const lightboxIndex = computed({
  get: () => open.value?.index ?? 0,
  set: (index: number) => {
    if (open.value) open.value = { ...open.value, index }
  },
})

const tilts = [-3, 2.2, -1.4, 3, -2.2, 1.4, -2.8, 1.8]
const tapes = ['', 'tape-glow', 'tape-brand']
const isDev = import.meta.env.DEV

const walls = computed(() =>
  [
    { id: 'us' as const, photos: usPhotos },
    { id: 'pet' as const, photos: petPhotos },
  ].filter((w) => w.photos.length),
)

// Dev-only placeholders so the wall's look is visible before photos are added.
const placeholders = [
  { doodle: t.accent, caption: 'our first photo?' },
  { doodle: 'star', caption: 'that one trip…' },
  { doodle: 'swirl', caption: 'last summer' },
  { doodle: 'sparkle', caption: 'a favorite' },
]
</script>

<template>
  <section
    v-if="memoryPhotos.length || isDev"
    id="us"
    class="relative bg-page py-20 sm:py-24"
    aria-labelledby="us-title"
  >
    <SnowCap />
    <div class="wrap">
      <div class="relative mx-auto max-w-2xl text-center" data-reveal>
        <p class="eyebrow">how we got here</p>
        <h2 id="us-title" class="section-title mt-2">{{ copy.memoriesTitle }}</h2>
        <p class="mt-3 text-ink-soft">{{ copy.memoriesSubtitle }}</p>
        <Doodle :name="t.accent" :size="44" class="absolute -top-2 right-2 rotate-12 text-heart sm:right-10" />
        <Doodle name="swirl" :size="70" class="absolute top-10 left-0 hidden text-glow sm:block" />
      </div>

      <template v-if="memoryPhotos.length">
        <div v-for="wall in walls" :key="wall.id">
          <!-- The pet's corner heading (photos named pet-*) -->
          <div v-if="wall.id === 'pet'" class="relative mx-auto mt-24 max-w-xl text-center" data-reveal>
            <PetPeek :size="84" sweater class="mx-auto" />
            <p class="eyebrow mt-1">and our favorite little {{ pet?.kind === 'cat' ? 'furball' : 'buddy' }}</p>
            <h3 class="mt-1 font-display text-3xl text-ink sm:text-4xl">{{ pet?.name ?? 'Our pet' }}’s corner</h3>
            <Doodle name="sparkle" :size="34" class="absolute top-6 left-6 text-glow sm:left-16" />
            <Doodle :name="t.accent" :size="30" class="absolute top-10 right-6 -rotate-12 text-heart sm:right-16" />
          </div>

          <ul
            class="mx-auto flex max-w-5xl flex-wrap justify-center gap-x-4 gap-y-10 sm:gap-x-8"
            :class="wall.id === 'pet' ? 'mt-10' : 'mt-14'"
            role="list"
            :aria-label="wall.id === 'pet' ? `Photos of ${pet?.name ?? 'our pet'}` : 'Photos of us'"
          >
            <li
              v-for="(p, i) in wall.photos"
              :key="p.name"
              class="w-[calc((100%-1rem)/2)] sm:w-[calc((100%-4rem)/3)] lg:w-[calc((100%-6rem)/4)]"
              data-reveal
            >
              <figure
                class="polaroid group relative bg-[#ffffff] p-2.5 pb-3 shadow-[0_10px_24px_-12px_rgb(26_34_56/0.45)] transition-[rotate,translate,scale] duration-500 hover:z-10 hover:scale-[1.04] hover:rotate-0 sm:p-3"
                :style="{ rotate: `${tilts[(i + (wall.id === 'pet' ? 3 : 0)) % tilts.length]}deg` }"
              >
                <span class="tape !w-20" :class="tapes[i % tapes.length]" aria-hidden="true" />
                <button
                  type="button"
                  class="block aspect-square w-full overflow-hidden bg-[#e6e9ed]"
                  :style="p.blur ? { backgroundImage: `url(${p.blur})`, backgroundSize: 'cover' } : undefined"
                  :aria-label="`Open photo: ${p.alt}`"
                  @click="open = { wall: wall.id, index: i }"
                >
                  <img
                    :src="p.thumb"
                    :alt="p.alt"
                    :width="p.w"
                    :height="p.h"
                    loading="lazy"
                    decoding="async"
                    class="h-full w-full object-cover"
                    :style="{ objectPosition: p.focus ?? '50% 30%' }"
                  />
                </button>
                <figcaption class="px-1 pt-2 text-center">
                  <span v-if="p.caption" class="script block text-xl leading-tight text-[#2b2a33] sm:text-[1.4rem]">{{ p.caption }}</span>
                  <span v-if="p.when" class="mt-0.5 block text-[0.7rem] font-medium tracking-wide text-[#6b6a73]">{{ p.when }}</span>
                </figcaption>
              </figure>
            </li>
          </ul>
        </div>
      </template>

      <!-- Dev-only preview of the wall until photos are added -->
      <div v-else class="mt-14">
        <ul class="mx-auto grid max-w-5xl grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-4 sm:gap-x-8" role="list">
          <li v-for="(ph, i) in placeholders" :key="i">
            <figure
              class="relative bg-[#ffffff] p-2.5 pb-3 shadow-[0_10px_24px_-12px_rgb(26_34_56/0.45)] sm:p-3"
              :style="{ rotate: `${tilts[i]}deg` }"
            >
              <span class="tape !w-20" :class="tapes[i % tapes.length]" aria-hidden="true" />
              <div class="flex aspect-square items-center justify-center bg-[#e6e9ed] text-heart/60">
                <Doodle :name="ph.doodle" :size="56" />
              </div>
              <figcaption class="script px-1 pt-2 text-center text-xl text-[#2b2a33]">{{ ph.caption }}</figcaption>
            </figure>
          </li>
        </ul>
        <p class="mx-auto mt-8 max-w-md rounded-2xl border border-dashed border-line px-5 py-3 text-center text-sm text-ink-soft">
          Dev preview: drop photos in <code class="font-semibold">memories-raw/</code> and run
          <code class="font-semibold">yarn memories</code>. This section stays hidden on the live site until there are photos.
        </p>
      </div>
    </div>

    <Lightbox
      v-if="open !== null"
      v-model:index="lightboxIndex"
      :photos="lightboxPhotos"
      @close="open = null"
    />
  </section>
</template>
