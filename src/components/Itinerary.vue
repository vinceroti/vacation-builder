<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { copy, days } from '../lib/trip'
import { useTripClock } from '../composables/useTripClock'
import DayColumn from './DayColumn.vue'
import SnowCap from './SnowCap.vue'
import StringLights from './icons/StringLights.vue'
import Doodle from './icons/Doodle.vue'

const { todayId, focusItem } = useTripClock()
const isDesktop = useMediaQuery('(min-width: 1024px)')

const active = ref<string>(todayId.value ?? focusItem.value?.day ?? days[0]?.id ?? '')
// Follow the clock onto the current day (but don't fight a manual choice afterwards).
let userPicked = false
watch(todayId, (id) => {
  if (id && !userPicked) active.value = id
})

const tabs = ref<HTMLButtonElement[]>([])
function select(id: string) {
  userPicked = true
  active.value = id
}
function onKey(e: KeyboardEvent, i: number) {
  const n = days.length
  let next = -1
  if (e.key === 'ArrowRight') next = (i + 1) % n
  else if (e.key === 'ArrowLeft') next = (i - 1 + n) % n
  else if (e.key === 'Home') next = 0
  else if (e.key === 'End') next = n - 1
  if (next < 0) return
  e.preventDefault()
  select(days[next].id)
  nextTick(() => tabs.value[next]?.focus())
}

const focusFor = (id: string) => (focusItem.value?.day === id ? focusItem.value : null)
// Phones and tablets get tabs. On desktop every day is visible: 1–3 days side by side,
// 4 as a 2×2 grid, and longer trips wrap three to a row.
const tabMode = computed(() => !isDesktop.value)
const cols: Record<number, string> = {
  1: 'lg:mx-auto lg:max-w-2xl',
  2: 'lg:grid-cols-2 lg:gap-6 xl:gap-8',
  3: 'lg:grid-cols-[1fr_1.3fr_1fr] lg:gap-5 xl:gap-7',
  4: 'lg:grid-cols-2 lg:gap-x-6 lg:gap-y-10 xl:gap-x-8',
}
const gridCols = computed(() =>
  tabMode.value ? '' : (cols[days.length] ?? 'lg:grid-cols-6 lg:gap-x-5 lg:gap-y-10 xl:gap-x-7'),
)
// Five or more days: a 6-track grid, two tracks per day, so leftover days in the last row sit centred.
const wide = days.length > 4
function cellClass(i: number) {
  if (tabMode.value || !wide) return ''
  const n = days.length
  const rest = n % 3
  if (rest === 1 && i === n - 1) return 'lg:col-span-2 lg:col-start-3'
  if (rest === 2 && i === n - 2) return 'lg:col-span-2 lg:col-start-2'
  return 'lg:col-span-2'
}
</script>

<template>
  <section id="itinerary" class="wintry-bg relative py-20 sm:py-24" aria-labelledby="itinerary-title">
    <SnowCap color="var(--page-alt)" />
    <div class="wrap">
      <div class="relative mx-auto max-w-2xl text-center" data-reveal>
        <Doodle name="star" :size="38" class="absolute top-0 left-2 -rotate-12 text-glow sm:left-16" />
        <Doodle name="sparkle" :size="30" class="absolute top-12 right-3 text-heart/70 sm:right-20" />
        <p class="eyebrow">the plan, more or less</p>
        <h2 id="itinerary-title" class="section-title mt-2">Itinerary</h2>
        <p class="mt-3 text-ink-soft">
          {{ copy.itineraryIntro }}
        </p>
        <div class="mx-auto mt-6 max-w-md text-brand/70 dark:text-snow/40">
          <StringLights />
        </div>
      </div>

      <!-- Mobile / tablet: tabs -->
      <div
        v-if="tabMode"
        role="tablist"
        aria-label="Trip days"
        class="frost sticky top-3 z-20 mx-auto mt-10 flex max-w-full gap-1 overflow-x-auto rounded-full p-1.5 [scrollbar-width:none]"
        :class="days.length <= 3 ? 'max-w-md' : 'w-fit'"
      >
        <button
          v-for="(d, i) in days"
          :id="`tab-${d.id}`"
          :key="d.id"
          ref="tabs"
          type="button"
          role="tab"
          class="tap relative min-w-[4.75rem] flex-1 shrink-0 rounded-full px-3 text-sm font-semibold whitespace-nowrap transition-colors"
          :class="active === d.id ? 'bg-brand text-snow dark:bg-glow dark:text-night-900' : 'text-ink hover:bg-card-strong'"
          :aria-selected="active === d.id"
          :aria-controls="`panel-${d.id}`"
          :tabindex="active === d.id ? 0 : -1"
          @click="select(d.id)"
          @keydown="onKey($event, i)"
        >
          {{ d.short }}
          <span class="font-normal opacity-75">{{ d.dom }}</span>
          <span
            v-if="todayId === d.id"
            class="absolute top-1.5 right-3 size-1.5 rounded-full bg-heart"
            aria-label="today"
          />
        </button>
      </div>

      <div class="mt-6 grid gap-6 lg:mt-14" :class="gridCols">
        <div
          v-for="(d, i) in days"
          v-show="!tabMode || active === d.id"
          :id="`panel-${d.id}`"
          :key="d.id"
          :class="cellClass(i)"
          :role="tabMode ? 'tabpanel' : undefined"
          :aria-labelledby="tabMode ? `tab-${d.id}` : undefined"
          :tabindex="tabMode ? 0 : undefined"
          data-reveal
        >
          <DayColumn
            :day="d"
            :index="i"
            :is-today="todayId === d.id"
            :focus-index="focusFor(d.id)?.index ?? null"
            :focus-state="focusFor(d.id)?.state ?? null"
          />
        </div>
      </div>
    </div>
  </section>
</template>
