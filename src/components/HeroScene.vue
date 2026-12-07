<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDark, useLocalStorage, useToggle } from '@vueuse/core'
import Snowfall from './Snowfall.vue'
import SnowCap from './SnowCap.vue'
import TripIcon from './icons/TripIcon.vue'
import Doodle from './icons/Doodle.vue'
import { heroSvg } from '../scene'
import { copy, days, pet, t, trip } from '../lib/trip'
import { weekdayShort, zoneAbbr } from '../lib/time'
import { useTripClock } from '../composables/useTripClock'

const scene = heroSvg({
  scene: t.sceneId,
  season: t.season,
  people: trip.people,
  pet: pet ? { kind: pet.kind, fur: pet.fur, stripes: pet.stripes, sweater: pet.sweater } : null,
  tripType: t.tripType,
})
const snowOn = useLocalStorage('snowfall', true)
const isDark = useDark()
const toggleDark = useToggle(isDark)

const { phase, remaining, dayNumber, todayId, sleeps, checkIn } = useTripClock()
const checkInLine = `${weekdayShort(trip.stay.checkIn.date)} ${t.checkInLabel} ${zoneAbbr(trip.timezone, checkIn)}`
const petFur = pet?.fur ?? (pet?.kind === 'cat' ? '#e0a25e' : '#8a5c34')
const pad = (n: number) => String(n).padStart(2, '0')
const units = computed(() => [
  { v: remaining.value.days, l: remaining.value.days === 1 ? 'day' : 'days' },
  { v: pad(remaining.value.hours), l: 'hrs' },
  { v: pad(remaining.value.minutes), l: 'min' },
  { v: pad(remaining.value.seconds), l: 'sec' },
])
const today = computed(() => days.find((d) => d.id === todayId.value))
// Tap-to-twinkle: tap the village for party lights, tap a window to switch it on/off,
// tap the little people for a heart (couples), stars + hopping kids (families) or confetti (friends).
const party = ref(false)
const love = ref(false)
const wag = ref(false)
const discovered = useLocalStorage('village-tapped', false)
function onSceneTap(e: MouseEvent) {
  const t = e.target as Element
  const win = t.closest('[data-w]')
  if (win) {
    const w = win.getAttribute('data-w')
    sceneEl.value?.querySelectorAll(`[data-w="${w}"]`).forEach((el) => el.classList.toggle('off'))
  } else if (t.closest('#h-pup')) {
    wag.value = false
    requestAnimationFrame(() => (wag.value = true))
  } else if (t.closest('#h-couple')) {
    love.value = false
    requestAnimationFrame(() => (love.value = true))
  } else if (t.closest('#h-village, #h-front, #h-ridge')) {
    party.value = !party.value
  } else return
  discovered.value = true
}
const sceneEl = ref<HTMLElement | null>(null)

const countdownSr = computed(() => {
  const r = remaining.value
  return `${r.days} days, ${r.hours} hours and ${r.minutes} minutes until ${copy.countdownTo}.`
})

</script>

<template>
  <header
    id="top"
    class="relative isolate flex min-h-[640px] flex-col overflow-hidden"
    style="height: min(100svh, 920px)"
  >
    <!-- Layered illustration -->
    <!-- Tappable scene. Keyboard users get the same fun via the Twinkle button. -->
    <div
      ref="sceneEl"
      class="hero-scene absolute inset-0 -z-10 [&>svg]:h-full [&>svg]:w-full"
      :class="{ 'lights-party': party, 'hs-love': love, 'hs-wag': wag }"
      @click="onSceneTap"
      v-html="scene"
    />
    <Snowfall v-if="t.snow" :enabled="snowOn" />

    <!-- Toggles -->
    <div class="wrap relative z-10 flex justify-end gap-2 pt-4">
      <button
        v-if="t.snow"
        type="button"
        class="tap frost inline-flex items-center gap-2 rounded-full px-3.5 text-sm font-medium text-ink"
        :aria-pressed="snowOn"
        @click="snowOn = !snowOn"
      >
        <TripIcon name="snowflake" :size="18" />
        <span>Snow<span class="hidden xs:inline">&nbsp;{{ snowOn ? 'on' : 'off' }}</span></span>
      </button>
      <button
        type="button"
        class="tap frost inline-flex items-center gap-2 rounded-full px-3.5 text-sm font-medium text-ink"
        :aria-pressed="party"
        @click="party = !party; discovered = true"
      >
        <TripIcon name="lights" :size="18" />
        <span>Twinkle</span>
      </button>
      <button
        type="button"
        class="tap frost inline-flex items-center justify-center rounded-full text-ink"
        :aria-label="isDark ? 'Switch to daytime colours' : 'Switch to night colours'"
        @click="toggleDark()"
      >
        <TripIcon :name="isDark ? 'sun' : 'moon'" :size="20" />
      </button>
    </div>

    <!-- Copy -->
    <div data-hero-copy class="wrap pointer-events-none relative isolate flex flex-1 flex-col items-center pt-[5vh] text-center sm:pt-[8vh]">
      <!-- Scrim: keeps the copy legible over the mountains -->
      <div class="hero-scrim pointer-events-none absolute inset-x-[-20%] top-[-4rem] -z-10 h-[calc(100%+2rem)] sm:inset-x-0" aria-hidden="true" />
      <p data-hero-in class="hero-shadow script inline-flex items-center gap-2 text-[1.65rem] leading-none text-accent-ink sm:text-3xl dark:text-glow-200">
        <Doodle name="sparkle" :size="22" class="text-glow" />
        {{ copy.tagline }}
        <Doodle name="sparkle" :size="22" class="-scale-x-100 text-glow" />
      </p>
      <h1
        data-hero-in
        class="mt-3 text-[clamp(3.4rem,15vw,8.5rem)] leading-[0.9] text-brand drop-shadow-[0_2px_18px_rgb(255_255_255/0.35)] dark:text-snow dark:drop-shadow-[0_2px_24px_color-mix(in_srgb,var(--glow)_35%,transparent)]"
      >
        {{ trip.title }}
      </h1>
      <Doodle
        name="underline"
        :size="300"
        class="hero-underline -mt-1 w-[min(70vw,26rem)] text-heart dark:text-heart-300"
      />
      <p data-hero-in class="hero-shadow mt-4 font-display text-xl text-ink sm:text-2xl">
        <span class="sm:whitespace-nowrap">{{ trip.subtitle }}</span><span aria-hidden="true" class="hidden text-accent-ink sm:inline">&nbsp;·&nbsp;</span><span class="sr-only sm:hidden">, </span><span class="block whitespace-nowrap sm:inline">{{ t.dates }}</span>
      </p>
      <p data-hero-in class="hero-shadow script mt-1 inline-flex items-center gap-2 text-3xl leading-none text-ink">
        <template v-if="t.couple && t.names.length === 2">
          {{ t.names[0] }}
          <TripIcon name="heart" :size="20" class="heart-beat fill-heart text-heart dark:fill-heart-300 dark:text-heart-300" />
          <span class="sr-only">and</span>
          {{ t.names[1] }}
        </template>
        <template v-else>{{ pet ? t.names.join(', ') : t.namesLine }}</template>
        <template v-if="pet">
          <span class="text-2xl text-ink-soft">&amp;</span>
          {{ pet.name }}
          <TripIcon name="paw" :size="18" class="fill-current" :style="{ color: petFur }" />
        </template>
      </p>

      <!-- Countdown / trip status -->
      <div data-hero-in class="pointer-events-auto mt-6 sm:mt-8">
        <template v-if="phase === 'before'">
          <p class="sr-only">{{ countdownSr }}</p>
          <div aria-hidden="true" class="frost flex items-stretch gap-1 rounded-2xl p-2 sm:gap-2 sm:p-2.5">
            <div
              v-for="u in units"
              :key="u.l"
              class="flex w-[4.1rem] flex-col items-center rounded-xl bg-card-strong py-2 sm:w-20 sm:py-2.5"
            >
              <span class="font-display text-3xl leading-none tabular-nums text-ink sm:text-4xl">{{ u.v }}</span>
              <span class="mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink-soft">{{ u.l }}</span>
            </div>
          </div>
          <p class="hero-shadow mt-2.5 text-sm font-medium text-ink">until {{ copy.countdownTo }} · {{ checkInLine }}</p>
          <p v-if="sleeps > 0" class="hero-shadow script mt-1 text-2xl text-accent-ink dark:text-glow-200">
            {{ sleeps === 1 ? copy.sleepsOne : copy.sleepsMany.replace('{n}', String(sleeps)) }}
          </p>
          <p v-else class="hero-shadow script mt-1 text-2xl text-accent-ink dark:text-glow-200">it's today!!</p>
        </template>

        <div v-else-if="phase === 'during'" class="frost rounded-2xl px-6 py-3.5">
          <p class="font-display text-3xl text-ink">Day {{ dayNumber }} <span class="text-ink-soft">/ {{ days.length }}</span></p>
          <p v-if="today" class="text-sm font-medium text-ink-soft">{{ today.label }} · {{ today.theme }}</p>
        </div>

        <a
          v-else
          href="#photos"
          class="tap frost inline-flex items-center gap-2 rounded-full px-6 py-3 font-display text-xl text-ink transition hover:bg-card-strong"
        >
          See the photos <TripIcon name="arrow-down" :size="20" />
        </a>
      </div>
    </div>

    <!-- A little nudge to play with the village -->
    <p
      v-if="!discovered"
      class="script pointer-events-none absolute bottom-9 left-4 z-10 flex items-end gap-1 text-2xl leading-none text-[var(--hint)] sm:bottom-12 sm:left-[9%]"
      aria-hidden="true"
    >
      {{ copy.sceneHint }}
      <Doodle name="arrow" :size="34" class="-mb-1 rotate-[200deg] text-heart" />
    </p>

    <SnowCap edge="bottom" />
  </header>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  [data-hero-in] {
    animation: hero-in 1.1s cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  [data-hero-in]:nth-of-type(2) { animation-delay: 0.08s; }
  [data-hero-in]:nth-of-type(3) { animation-delay: 0.16s; }
  [data-hero-in]:nth-of-type(4) { animation-delay: 0.24s; }
  [data-hero-in]:nth-of-type(5) { animation-delay: 0.32s; }
}
@keyframes hero-in {
  from { opacity: 0; transform: translateY(18px); }
}
/* The title is the LCP element: rise in without starting invisible. */
h1[data-hero-in] {
  animation-name: hero-rise;
}
@keyframes hero-rise {
  from { transform: translateY(14px); }
}
.hero-scrim {
  background: radial-gradient(ellipse 62% 52% at 50% 38%, var(--scrim) 0%, var(--scrim-soft) 45%, transparent 75%);
}
@media (max-width: 640px) {
  .hero-scrim {
    background: radial-gradient(ellipse 75% 50% at 50% 38%, var(--scrim) 0%, var(--scrim-soft) 50%, transparent 80%);
  }
}
.hero-shadow {
  text-shadow: 0 1px 12px rgb(247 247 244 / 0.7);
}
.hero-underline {
  height: auto;
}
@media (prefers-reduced-motion: no-preference) {
  .hero-underline :deep(path) {
    stroke-dasharray: 700;
    stroke-dashoffset: 700;
    animation: draw 1.4s 0.5s cubic-bezier(0.65, 0, 0.35, 1) forwards;
  }
  .heart-beat {
    animation: beat 2.4s ease-in-out infinite;
  }
}
@keyframes draw {
  to { stroke-dashoffset: 0; }
}
@keyframes beat {
  0%, 60%, 100% { transform: scale(1); }
  70% { transform: scale(1.25); }
  80% { transform: scale(1); }
  90% { transform: scale(1.18); }
}
:global(.dark) .hero-shadow {
  text-shadow: 0 1px 14px rgb(26 34 56 / 0.95), 0 0 2px rgb(26 34 56 / 0.8);
}
</style>

<!-- Styles for the injected SVG scene (not scoped: it's v-html content) -->
<style>
.hero-scene #h-village,
.hero-scene #h-couple,
.hero-scene #h-pup {
  cursor: pointer;
}
.hero-scene [data-w] {
  transition: opacity 0.35s ease, fill 0.35s ease;
}
.hero-scene .hs-winglow [data-w].off {
  opacity: 0;
}
.hero-scene .hs-wins [data-w].off {
  fill: var(--house-2);
  opacity: 0.9;
}
.hero-scene.lights-party #h-bulbs circle:nth-child(4n + 1),
.hero-scene.lights-party #h-bulb-glow circle:nth-child(4n + 1) { fill: #ff5a6e; }
.hero-scene.lights-party #h-bulbs circle:nth-child(4n + 2),
.hero-scene.lights-party #h-bulb-glow circle:nth-child(4n + 2) { fill: #7fe0a0; }
.hero-scene.lights-party #h-bulbs circle:nth-child(4n + 3),
.hero-scene.lights-party #h-bulb-glow circle:nth-child(4n + 3) { fill: #ffd36e; }
.hero-scene.lights-party #h-bulbs circle:nth-child(4n),
.hero-scene.lights-party #h-bulb-glow circle:nth-child(4n) { fill: #8ec5ff; }

.hero-scene .hs-heart,
.hero-scene .hs-steam,
.hero-scene .hs-kid,
.hero-scene .hs-confetti > *,
.hero-scene #h-pup {
  transform-box: fill-box;
}
.hero-scene .hs-confetti > * {
  transform-origin: center;
}
.hero-scene .hs-tail {
  transform-box: fill-box;
  transform-origin: 100% 100%;
}
.hero-scene .hs-heart,
.hero-scene .hs-steam {
  transform-box: fill-box;
  transform-origin: center;
}
@media (prefers-reduced-motion: no-preference) {
  .hero-scene.lights-party #h-bulbs circle:nth-child(3n) { animation: hs-twinkle 0.9s ease-in-out infinite alternate; }
  .hero-scene.lights-party #h-bulbs circle:nth-child(3n + 1) { animation: hs-twinkle 1.3s 0.3s ease-in-out infinite alternate; }
  .hero-scene .hs-heart { animation: hs-float 3.2s ease-in-out infinite; }
  .hero-scene.hs-love .hs-heart { animation: hs-pop 0.9s cubic-bezier(0.34, 1.56, 0.64, 1), hs-float 3.2s 0.9s ease-in-out infinite; }
  .hero-scene .hs-steam { animation: hs-steam 2.6s ease-in-out infinite; }
  .hero-scene.hs-love .hs-confetti > * { animation: hs-confetti 1.3s cubic-bezier(0.2, 0.7, 0.3, 1) both; }
  .hero-scene.hs-love .hs-kid { animation: hs-hop 0.45s ease-out 3; }
  .hero-scene.hs-love .hs-kid + .hs-kid { animation-delay: 0.12s; }
  .hero-scene .hs-tail { animation: hs-wag 0.5s ease-in-out infinite alternate; }
  .hero-scene.hs-wag .hs-tail { animation-duration: 0.12s; }
  .hero-scene.hs-wag #h-pup { transform-origin: 50% 100%; animation: hs-hop 0.5s ease-out 2; }
}
@keyframes hs-wag {
  from { rotate: -14deg; }
  to { rotate: 16deg; }
}
@keyframes hs-hop {
  40% { transform: translateY(-6px); }
}
@keyframes hs-twinkle { to { opacity: 0.25; } }
@keyframes hs-confetti {
  0% { opacity: 1; transform: translate(0, 0) rotate(0deg); }
  60% { opacity: 1; transform: translate(var(--dx), var(--dy)) rotate(var(--rot)); }
  100% { opacity: 0; transform: translate(var(--dx), calc(var(--dy) + 26px)) rotate(var(--rot)); }
}
@keyframes hs-float {
  50% { transform: translateY(-4px) scale(1.06); }
}
@keyframes hs-pop {
  0% { transform: scale(1); }
  40% { transform: translateY(-10px) scale(2.2); }
  100% { transform: scale(1); }
}
@keyframes hs-steam {
  0%, 100% { opacity: 0.35; transform: translateY(0); }
  50% { opacity: 0.9; transform: translateY(-1.5px); }
}
</style>
