<script setup lang="ts">
import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { copy, pet, t, trip } from '../lib/trip'
import TripIcon from './icons/TripIcon.vue'
import SnowCap from './SnowCap.vue'
import Doodle from './icons/Doodle.vue'
import PetPeek from './icons/PetPeek.vue'

const packingList = trip.packingList
// Keyed by trip so a new trip starts with an empty checklist.
const packed = useLocalStorage<string[]>(`packing-list:${trip.title}:${trip.stay.checkIn.date}`, [])
const toggle = (item: string) => {
  packed.value = packed.value.includes(item) ? packed.value.filter((i) => i !== item) : [...packed.value, item]
}
const done = computed(() => packingList.filter((i) => packed.value.includes(i)).length)

/** Split "text with **bold** bits" into parts, so tips can bold words without v-html. */
const parts = (s: string) => s.split(/\*\*(.+?)\*\*/g).map((text, i) => ({ text, bold: i % 2 === 1 }))
const tilts = ['tilt-l', 'tilt-r']
const tapes = ['tape-glow', 'tape-brand', '']
</script>

<template>
  <section id="know" class="relative bg-page py-20 sm:py-24" aria-labelledby="know-title">
    <SnowCap />
    <div class="wrap">
      <div class="mx-auto max-w-2xl text-center" data-reveal>
        <p class="eyebrow">the boring-but-useful bits</p>
        <h2 id="know-title" class="section-title mt-2">Know before you go</h2>
      </div>

      <div class="mt-12 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <div class="grid content-start gap-5">
          <article
            v-for="(tip, i) in trip.tips"
            :key="tip.title"
            class="frost relative rounded-3xl p-6 sm:p-7"
            :class="tilts[i % tilts.length]"
            data-reveal
          >
            <span class="tape" :class="tapes[i % tapes.length]" aria-hidden="true" />
            <div class="flex items-center gap-3">
              <span
                class="flex size-11 items-center justify-center rounded-full text-snow"
                :class="tip.icon === 'pup' || tip.icon === 'paw' ? 'bg-heart' : 'bg-brand dark:bg-glow dark:text-night-900'"
              >
                <TripIcon :name="tip.icon" />
              </span>
              <h3 class="text-2xl text-ink">{{ tip.title }}</h3>
            </div>
            <ul class="mt-4 grid gap-3 text-ink-soft" role="list">
              <li v-for="(item, j) in tip.items" :key="j" class="flex gap-3">
                <TripIcon
                  v-if="tip.icon === 'pup' || tip.icon === 'paw'"
                  name="paw"
                  :size="16"
                  class="mt-1 fill-current text-accent-ink/70"
                />
                <span v-else class="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                <span>
                  <template v-for="(part, k) in parts(item)" :key="k">
                    <strong v-if="part.bold" class="font-semibold text-ink">{{ part.text }}</strong>
                    <template v-else>{{ part.text }}</template>
                  </template>
                </span>
              </li>
            </ul>
            <p v-if="tip.note" class="script mt-3 text-xl text-accent-ink">{{ tip.note }}</p>
          </article>

          <p
            v-if="trip.info"
            class="flex items-start gap-3 rounded-2xl border border-dashed border-line px-5 py-4 text-sm text-ink-soft"
            data-reveal
          >
            <TripIcon name="info" :size="20" class="mt-px text-accent-ink" />
            <span>
              Times can change, so check
              <a
                :href="trip.info.url"
                class="font-semibold text-accent-ink underline decoration-1 underline-offset-4 hover:decoration-2"
                target="_blank"
                rel="noopener"
              >{{ trip.info.label }}<span class="sr-only"> (opens in a new tab)</span></a>
              before you go.
            </span>
          </p>
        </div>

        <article class="notepad tilt-s relative mt-12 rounded-md lg:mt-0 p-6 pl-14 shadow-[0_14px_30px_-16px_rgb(26_34_56/0.5)] sm:p-7 sm:pl-16" data-reveal aria-labelledby="packing-title">
          <span class="tape" aria-hidden="true" />
          <Doodle :name="t.season === 'winter' ? 'holly' : 'sparkle'" :size="46" class="absolute -top-4 right-1 rotate-12 sm:-right-3" />
          <div v-if="pet" class="absolute bottom-full left-6 flex items-end gap-1 sm:left-auto sm:right-16">
            <PetPeek :size="64" sweater />
            <span class="script mb-6 -rotate-6 text-lg leading-none whitespace-nowrap text-accent-ink">{{ pet.name }} approves</span>
          </div>
          <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <h3 id="packing-title" class="script text-4xl leading-none text-ink">{{ copy.packingTitle }}</h3>
            </div>
            <p class="text-sm font-semibold tabular-nums text-ink-soft" aria-live="polite">
              {{ done }}/{{ packingList.length }}<span class="sr-only"> packed</span>
            </p>
          </div>
          <div class="mt-4 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <div
              class="h-full rounded-full bg-accent transition-[width] duration-500"
              :style="{ width: `${(done / packingList.length) * 100}%` }"
            />
          </div>
          <p
            v-if="done === packingList.length"
            class="script mt-3 -rotate-1 text-2xl text-accent-ink"
            role="status"
          >
            {{ copy.packedMessage }}
          </p>
          <ul class="mt-4 grid sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2" role="list">
            <li v-for="item in packingList" :key="item">
              <label
                class="tap group flex h-11 cursor-pointer items-center gap-3 rounded-lg px-2 transition-colors hover:bg-glow/15 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-[var(--focus)]"
              >
                <input
                  type="checkbox"
                  class="peer sr-only"
                  :checked="packed.includes(item)"
                  @change="toggle(item)"
                />
                <span
                  class="flex size-6 shrink-0 items-center justify-center rounded-md border-2 border-ink-soft/50 text-white transition-colors peer-checked:border-accent peer-checked:bg-accent"
                  aria-hidden="true"
                >
                  <TripIcon name="check" :size="16" class="opacity-0 transition-opacity group-has-[:checked]:opacity-100" />
                </span>
                <span class="script text-2xl leading-none text-ink transition-colors peer-checked:text-ink-soft peer-checked:line-through peer-checked:decoration-heart peer-checked:decoration-2">{{ item }}</span>
              </label>
            </li>
          </ul>
        </article>
      </div>
    </div>
  </section>
</template>
