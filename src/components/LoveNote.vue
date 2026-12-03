<script setup lang="ts">
import { ref } from 'vue'
import { copy, t, trip } from '../lib/trip'
import Doodle from './icons/Doodle.vue'
import TripIcon from './icons/TripIcon.vue'

const open = ref(false)
const loveNote = trip.loveNote
const paragraphs = (loveNote?.body ?? '').split(/\n\s*\n/).map((p) => p.trim())
const postcard = t.tripType === 'friends'
</script>

<template>
  <section v-if="loveNote" class="relative bg-page pt-4 pb-6 sm:pt-6" aria-label="A note">
    <div class="wrap flex flex-col items-center" data-reveal>
      <!-- Friends: a postcard that flips over -->
      <template v-if="postcard">
        <button
          type="button"
          class="postcard relative block w-full max-w-[30rem] [perspective:1200px]"
          :class="{ 'is-open': open }"
          :aria-expanded="open"
          aria-controls="love-letter"
          @click="open = !open"
        >
          <span class="sr-only">{{ open ? 'Flip the postcard back' : `Read the postcard for ${loveNote.to}` }}</span>
          <span class="pc-inner grid [transform-style:preserve-3d]" aria-hidden="true">
            <!-- front -->
            <span class="pc-face pc-front flex min-h-[13rem] flex-col sm:min-h-[20rem] items-center justify-center overflow-hidden rounded-lg border-[6px] border-white text-snow shadow-[0_14px_30px_-14px_rgb(26_34_56/0.5)]">
              <span class="script text-2xl leading-none sm:text-3xl">greetings from</span>
              <span class="mt-1 font-display text-5xl leading-none sm:text-6xl">{{ trip.title }}</span>
              <Doodle name="star" :size="26" class="absolute top-4 left-5 -rotate-12 text-glow" />
              <Doodle name="sparkle" :size="22" class="absolute right-6 bottom-5 text-glow-200" />
            </span>
            <!-- back -->
            <span
              id="love-letter"
              class="pc-face pc-back grid min-h-[13rem] gap-4 rounded-lg sm:min-h-[20rem] sm:grid-cols-[1.5fr_1fr] bg-[var(--notepad)] p-5 text-left shadow-[0_14px_30px_-14px_rgb(26_34_56/0.5)] sm:p-6"
            >
              <span class="block border-b border-dashed border-line pb-4 sm:border-r sm:border-b-0 sm:pr-4 sm:pb-0">
                <span class="script block text-xl leading-snug text-ink sm:text-[1.4rem]">Hey {{ loveNote.to.replace(/^the /i, '') }},</span>
                <span v-for="(p, i) in paragraphs" :key="i" class="script mt-1 block text-lg leading-snug text-ink sm:text-[1.25rem]">{{ p }}</span>
                <span class="script mt-1 block text-xl leading-snug text-accent-ink">{{ copy.noteSignoff }} {{ loveNote.from }}</span>
              </span>
              <span class="flex flex-row-reverse items-end gap-4 sm:flex-col sm:items-stretch sm:gap-0">
                <span class="stamp ml-auto flex size-14 shrink-0 items-center justify-center bg-heart text-snow sm:size-16">
                  <Doodle name="star" :size="26" class="text-snow/90" />
                </span>
                <span class="w-full space-y-3 pb-2 sm:mt-auto">
                  <span class="script block border-b border-line pb-0.5 text-lg text-ink">to {{ loveNote.to }}</span>
                  <span class="block border-b border-line" />
                  <span class="block border-b border-line" />
                </span>
              </span>
            </span>
          </span>
        </button>
        <span class="script mt-3 text-xl text-accent-ink" aria-hidden="true">{{ open ? 'tap to flip back' : 'flip me!' }}</span>
        <!-- screen readers get the message as text -->
        <div class="sr-only" :aria-hidden="!open">
          <p>Hey {{ loveNote.to.replace(/^the /i, '') }},</p>
          <p v-for="(p, i) in paragraphs" :key="i">{{ p }}</p>
          <p>{{ copy.noteSignoff }} {{ loveNote.from }}</p>
        </div>
      </template>

      <template v-else>
      <!-- Envelope -->
      <button
        type="button"
        class="envelope group relative block aspect-[16/10] w-full max-w-[22rem] [perspective:900px]"
        :class="{ 'is-open': open }"
        :aria-expanded="open"
        aria-controls="love-letter"
        @click="open = !open"
      >
        <span class="sr-only">{{ open ? 'Close the note' : `Open the note for ${loveNote.to}` }}</span>
        <!-- body -->
        <span class="env-body absolute inset-0 rounded-xl shadow-[0_14px_30px_-14px_rgb(26_34_56/0.45)]" aria-hidden="true" />
        <!-- side folds -->
        <svg class="absolute inset-0 h-full w-full" viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 100 80 52 160 100" fill="none" stroke="rgb(61 74 107 / .22)" stroke-width=".8" vector-effect="non-scaling-stroke" />
        </svg>
        <span
          class="script absolute inset-x-0 bottom-[14%] text-center text-[1.7rem] leading-none text-night-900"
          aria-hidden="true"
        >
          for {{ loveNote.to }}
        </span>
        <!-- flap -->
        <span class="env-flap absolute inset-x-0 top-0 h-[60%] origin-top" aria-hidden="true" />
        <!-- wax seal -->
        <span
          class="seal absolute top-[46%] left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-heart text-snow shadow-md"
          aria-hidden="true"
        >
          <TripIcon v-if="t.couple" name="heart" :size="24" class="fill-snow/90" />
          <Doodle v-else name="star" :size="26" class="text-snow/90" />
        </span>
        <span
          class="script absolute -right-3 -bottom-8 rotate-[-6deg] text-xl text-accent-ink transition-opacity sm:-right-20 sm:bottom-6"
          :class="open ? 'opacity-0' : ''"
          aria-hidden="true"
        >
          open me!
        </span>
      </button>

      <!-- Letter -->
      <div
        id="love-letter"
        class="letter-wrap grid w-full max-w-xl"
        :class="open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
        :aria-hidden="!open"
      >
        <div class="overflow-hidden">
          <article class="notepad relative mx-2 mt-10 mb-4 rotate-[-0.8deg] rounded-md px-6 pt-8 pb-7 pl-14 shadow-[0_12px_30px_-16px_rgb(26_34_56/0.5)] sm:px-10 sm:pl-16">
            <span class="tape" aria-hidden="true" />
            <p class="script text-[1.9rem] leading-[2.75rem] text-ink">Dear {{ loveNote.to }},</p>
            <p
              v-for="(p, i) in paragraphs"
              :key="i"
              class="script text-[1.55rem] leading-[2.75rem] text-ink"
            >
              {{ p }}
            </p>
            <p class="script mt-1 flex items-center gap-2 text-[1.7rem] leading-[2.75rem] text-accent-ink">
              {{ copy.noteSignoff }} {{ loveNote.from }}
              <Doodle :name="t.accent" :size="30" class="text-heart" />
            </p>
          </article>
        </div>
      </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.env-body {
  background: linear-gradient(160deg, #fdfdfe, #eaeff5);
}
.env-flap {
  background: linear-gradient(180deg, #e8edf4, #dde4ee);
  clip-path: polygon(0 0, 100% 0, 50% 100%);
  border-radius: 0.75rem 0.75rem 0 0;
  z-index: 1;
}
.seal {
  z-index: 2;
  box-shadow:
    inset 0 -3px 0 rgb(0 0 0 / 0.18),
    0 3px 8px rgb(0 0 0 / 0.25);
  border: 3px dashed rgb(255 255 255 / 0.18);
}
:global(.dark) .env-body {
  background: linear-gradient(160deg, #cfd7e4, #b9c4d6);
}
:global(.dark) .env-flap {
  background: linear-gradient(180deg, #c0cadb, #b0bccf);
}

@media (prefers-reduced-motion: no-preference) {
  .env-flap {
    transition: transform 0.6s cubic-bezier(0.65, 0, 0.35, 1), z-index 0s 0.3s;
  }
  .seal {
    transition: transform 0.4s ease, opacity 0.3s ease;
  }
  .envelope:not(.is-open):hover .seal {
    transform: translate(-50%, -50%) rotate(-8deg) scale(1.06);
  }
  .letter-wrap {
    transition: grid-template-rows 0.7s cubic-bezier(0.65, 0, 0.35, 1);
  }
  .envelope:not(.is-open) {
    animation: nudge 4s ease-in-out 2s infinite;
  }
}
.is-open .env-flap {
  transform: rotateX(180deg);
  z-index: 0;
}
.is-open .seal {
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.6);
}
.pc-face {
  grid-area: 1 / 1;
  backface-visibility: hidden;
}
.pc-front {
  background:
    radial-gradient(circle at 75% 25%, rgb(255 255 255 / 0.18), transparent 45%),
    linear-gradient(150deg, var(--brand-600), var(--brand) 55%, var(--heart));
}
.pc-back {
  transform: rotateY(180deg);
}
.is-open .pc-inner {
  transform: rotateY(180deg);
}
.stamp {
  border: 3px dotted rgb(255 255 255 / 0.7);
  outline: 3px solid var(--heart);
  rotate: 4deg;
}
@media (prefers-reduced-motion: no-preference) {
  .pc-inner {
    transition: transform 0.8s cubic-bezier(0.65, 0, 0.35, 1);
  }
  .postcard:not(.is-open) {
    animation: nudge 4s ease-in-out 2s infinite;
  }
}
@keyframes nudge {
  0%, 88%, 100% { rotate: 0deg; }
  91% { rotate: -2deg; }
  94% { rotate: 2deg; }
  97% { rotate: -1deg; }
}
</style>
