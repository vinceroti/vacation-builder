<script setup lang="ts">
import { computed } from 'vue'
import { t, type TripDay } from '../lib/trip'
import TripIcon from './icons/TripIcon.vue'
import Doodle from './icons/Doodle.vue'

const looks = [
  { tape: '', tilt: 'lg:-rotate-[0.6deg]', doodle: 'star' },
  { tape: 'tape-glow', tilt: 'lg:rotate-[0.5deg]', doodle: 'sparkle' },
  { tape: 'tape-brand', tilt: 'lg:-rotate-[0.35deg]', doodle: t.accent },
] as const

const props = defineProps<{
  day: TripDay
  /** Position in the trip, for the alternating tape / tilt / doodle. */
  index: number
  isToday: boolean
  /** index of the highlighted item in this day, if any */
  focusIndex: number | null
  focusState: 'now' | 'next' | null
}>()
const look = computed(() => looks[props.index % looks.length])
</script>

<template>
  <article
    class="frost relative flex h-full flex-col rounded-3xl p-4 pt-6 transition-transform duration-500 hover:rotate-0 sm:p-7 sm:pt-8 lg:p-5 lg:pt-7 xl:p-6 xl:pt-8"
    :class="[look.tilt, isToday ? 'ring-2 ring-accent/70' : '']"
    :aria-labelledby="`day-${day.id}-title`"
  >
    <span class="tape" :class="look.tape" aria-hidden="true" />
    <Doodle
      :name="look.doodle"
      :size="34"
      class="absolute top-4 right-4 rotate-12 text-heart/70 dark:text-glow/70"
      :class="isToday ? 'hidden' : ''"
    />
    <header class="mb-6 flex items-start justify-between gap-3 border-b border-line pb-5">
      <div>
        <p class="eyebrow">{{ day.label }}</p>
        <h3 :id="`day-${day.id}-title`" class="mt-1.5 text-3xl leading-tight text-ink">{{ day.theme }}</h3>
      </div>
      <span
        v-if="isToday"
        class="mt-0.5 shrink-0 rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white"
      >
        Today
      </span>
    </header>

    <ol class="relative flex flex-col">
      <li
        v-for="(item, i) in day.items"
        :key="i"
        class="group/item grid grid-cols-[4.5rem_1fr] gap-x-3 sm:grid-cols-[5.75rem_1fr] sm:gap-x-4 lg:grid-cols-[2.25rem_1fr] lg:gap-x-3"
        :aria-current="focusIndex === i && focusState === 'now' ? 'time' : undefined"
      >
        <!-- Hanging time + icon -->
        <div class="flex flex-col items-end gap-2 pt-2 text-right lg:pt-2.5">
          <p
            class="font-display leading-[1.05] text-ink lg:hidden"
            :class="item.time.length > 8 ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'"
          >
            {{ item.time }}
          </p>
          <span
            class="wiggle flex size-9 items-center justify-center rounded-full border transition-colors"
            :class="
              focusIndex === i
                ? 'border-accent bg-accent text-white shadow-[0_0_0_5px_color-mix(in_srgb,var(--heart)_15%,transparent)]'
                : 'border-line bg-card-strong text-brand dark:text-glow'
            "
            aria-hidden="true"
          >
            <TripIcon :name="item.icon" :size="20" />
          </span>
        </div>

        <!-- Timeline entry -->
        <div class="relative border-l border-line pb-6 pl-3 sm:pl-4" :class="i === day.items.length - 1 ? 'border-transparent pb-0' : ''">
          <span
            class="absolute top-4 -left-[5px] size-[9px] rounded-full border-2"
            :class="focusIndex === i ? 'border-accent bg-accent' : 'border-line bg-page'"
            aria-hidden="true"
          />
          <div
            class="-mx-1 rounded-2xl px-2.5 py-2 transition-colors"
            :class="focusIndex === i ? 'bg-card-strong ring-1 ring-accent/40' : ''"
          >
            <p
              v-if="focusIndex === i && focusState"
              class="mb-1 inline-flex items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-accent-ink"
            >
              <span class="relative flex size-2">
                <span v-if="focusState === 'now'" class="pulse absolute inset-0 rounded-full bg-accent" />
                <span class="relative size-2 rounded-full bg-accent" />
              </span>
              {{ focusState === 'now' ? 'Happening now' : 'Up next' }}
            </p>
            <p class="mb-0.5 hidden font-display text-xl leading-tight text-ink lg:block">{{ item.time }}</p>
            <h4 class="text-base font-semibold leading-snug text-ink">{{ item.title }}</h4>
            <p class="mt-1 text-[0.95rem] leading-relaxed text-ink-soft">{{ item.description }}</p>
            <p
              v-if="item.aside"
              class="script mt-1 inline-flex -rotate-2 items-center gap-1 text-[1.35rem] leading-none text-accent-ink"
            >
              <Doodle name="arrow" :size="24" class="-mt-2 -scale-y-100 rotate-[-20deg] text-accent-ink/70" />
              {{ item.aside }}
            </p>
            <p v-if="item.tag || item.note" class="mt-2.5 flex flex-wrap items-center gap-2">
              <span
                v-if="item.tag === 'Book ahead'"
                class="rounded-full bg-heart px-2.5 py-1 text-xs font-semibold text-white"
              >
                Book ahead
              </span>
              <span
                v-else-if="item.tag === 'Free'"
                class="rounded-full border border-brand/40 px-2.5 py-0.5 text-xs font-semibold text-brand dark:border-brand-300/50 dark:text-brand-300"
              >
                Free
              </span>
              <span v-if="item.note" class="text-xs font-medium text-ink-soft">{{ item.note }}</span>
            </p>
            <div v-if="item.alternatives?.length" class="mt-3 grid gap-3">
            <div
              v-for="alt in item.alternatives"
              :key="alt.title"
              class="rounded-xl border border-dashed border-line bg-card px-3 py-2.5"
            >
              <p class="flex items-center gap-2 text-sm font-semibold text-ink">
                <span class="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-accent-ink">Or</span>
                <TripIcon :name="alt.icon" :size="18" class="text-brand dark:text-glow" />
                {{ alt.title }}
              </p>
              <p class="mt-1 text-sm leading-relaxed text-ink-soft">{{ alt.description }}</p>
              <p v-if="alt.tag || alt.note" class="mt-2 flex flex-wrap items-center gap-2">
                <span
                  v-if="alt.tag === 'Book ahead'"
                  class="rounded-full bg-heart px-2.5 py-1 text-xs font-semibold text-white"
                >
                  Book ahead
                </span>
                <span v-if="alt.note" class="text-xs font-medium text-ink-soft">{{ alt.note }}</span>
              </p>
            </div>
            </div>
          </div>
        </div>
      </li>
    </ol>
  </article>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .pulse {
    animation: pulse 1.8s ease-out infinite;
  }
}
@media (prefers-reduced-motion: no-preference) and (hover: hover) {
  .group\/item:hover .wiggle {
    animation: wiggle 0.6s ease-in-out;
  }
}
@keyframes wiggle {
  25% { rotate: -12deg; scale: 1.12; }
  50% { rotate: 10deg; }
  75% { rotate: -5deg; }
}
@keyframes pulse {
  to {
    transform: scale(2.6);
    opacity: 0;
  }
}
</style>
