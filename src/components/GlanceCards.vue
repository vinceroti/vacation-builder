<script setup lang="ts">
import { copy, days, t, trip } from '../lib/trip'
import { freezing, snowUnit, useForecast } from '../composables/useForecast'
import TripIcon from './icons/TripIcon.vue'
import { dateRange } from '../lib/time'

const { data: forecast, failed } = useForecast()

const snowLine = (snow: number | null, precip: number | null, low: number) => {
  if (snow != null && snow >= 0.1) return `${snow.toFixed(1)}${snowUnit} snow`
  if (precip != null) return `${precip}% ${low <= freezing ? 'snow' : 'rain'}`
  return ''
}
const first = days[0]
const last = days[days.length - 1]
const dayRange = first === last ? first?.short : `${first?.short}–${last?.short}`
const cardCount = 3 + (trip.sunset ? 1 : 0)
const stays = trip.stays?.length ? trip.stays.map((s) => ({ name: s.name, when: dateRange(s.from, s.to) })) : null
</script>

<template>
  <section class="relative bg-page pt-10 pb-20 sm:pt-12 sm:pb-24" aria-labelledby="glance-title">
    <div class="wrap">
      <h2 id="glance-title" class="sr-only">{{ copy.glanceTitle }}</h2>
      <p class="eyebrow mb-7 text-center text-3xl" data-reveal aria-hidden="true">{{ copy.glanceTitle }}</p>

      <ul
        class="grid grid-cols-1 gap-x-5 gap-y-8 pt-3 xs:grid-cols-2"
        :class="cardCount === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'"
        role="list"
      >
        <li class="frost glance relative rounded-3xl p-5 pt-6 tilt-l" data-reveal>
          <span class="tape !w-20 " aria-hidden="true" />
          <TripIcon name="calendar" class="text-accent-ink" :size="26" />
          <h3 class="mt-3 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">Dates</h3>
          <p class="mt-1 font-display text-2xl text-ink">{{ dayRange }}</p>
          <p class="text-ink-soft">{{ t.dates }}</p>
        </li>

        <li class="frost glance relative rounded-3xl p-5 pt-6 tilt-r" data-reveal>
          <span class="tape !w-20 tape-glow" aria-hidden="true" />
          <TripIcon name="cabin" class="text-accent-ink" :size="26" />
          <h3 class="mt-3 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">{{ stays ? 'Stays' : 'Stay' }}</h3>
          <ul v-if="stays" class="mt-2 grid gap-2" role="list">
            <li v-for="s in stays" :key="s.name">
              <p class="font-display text-lg leading-tight text-ink">{{ s.name }}</p>
              <p class="text-sm text-ink-soft">{{ s.when }}</p>
            </li>
          </ul>
          <p v-if="!stays" class="mt-1 font-display text-2xl text-ink">{{ trip.stay.name }}</p>
          <p v-if="!stays" class="text-ink-soft">
            Check-in {{ t.checkInLabel }} <span aria-hidden="true">·</span><span class="sr-only">,</span>
            check-out {{ t.checkOutLabel }}
          </p>
        </li>

        <li class="frost glance relative rounded-3xl p-5 pt-6 tilt-s" data-reveal aria-live="polite">
          <span class="tape !w-20 tape-brand" aria-hidden="true" />
          <TripIcon :name="t.season === 'winter' ? 'cloud-snow' : 'sun'" class="text-accent-ink" :size="26" />
          <h3 class="mt-3 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">Forecast</h3>
          <dl v-if="forecast" class="mt-2 grid gap-1.5">
            <div v-for="d in forecast" :key="d.date" class="flex items-baseline justify-between gap-2">
              <dt class="w-9 text-sm font-semibold text-ink">{{ d.short }}</dt>
              <dd class="flex-1 font-display text-xl text-ink tabular-nums">
                {{ d.high }}° <span class="text-base text-ink-soft">/ {{ d.low }}°</span>
              </dd>
              <dd class="text-right text-xs font-medium text-ink-soft">{{ snowLine(d.snow, d.precip, d.low) }}</dd>
            </div>
          </dl>
          <p v-else-if="failed" class="mt-1 text-ink">
            {{ trip.forecastFallback ?? 'Check the forecast closer to the trip.' }}
          </p>
          <div v-else class="mt-2 grid gap-2" aria-label="Loading forecast">
            <span v-for="n in 3" :key="n" class="h-6 animate-pulse rounded-md bg-line" />
          </div>
        </li>

        <li v-if="trip.sunset" class="frost glance relative rounded-3xl p-5 pt-6 tilt-r" data-reveal>
          <span class="tape !w-20 " aria-hidden="true" />
          <TripIcon name="sunset" class="text-accent-ink" :size="26" />
          <h3 class="mt-3 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">Tonight’s sunset</h3>
          <p class="mt-1 font-display text-2xl text-ink">{{ trip.sunset }}</p>
          <p class="text-ink-soft">The lights come on around dusk.</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.glance {
  background:
    linear-gradient(160deg, rgb(255 255 255 / 0.5), transparent 55%),
    var(--card);
}
:global(.dark) .glance {
  background:
    linear-gradient(160deg, color-mix(in srgb, var(--glow) 7%, transparent), transparent 55%),
    var(--card);
}
</style>
