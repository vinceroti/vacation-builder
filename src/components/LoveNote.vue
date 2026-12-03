<script setup lang="ts">
import { ref } from 'vue'
import { copy, t, trip } from '../lib/trip'
import Doodle from './icons/Doodle.vue'
import TripIcon from './icons/TripIcon.vue'

const open = ref(false)
const loveNote = trip.loveNote
const paragraphs = (loveNote?.body ?? '').split(/\n\s*\n/).map((p) => p.trim())
</script>

<template>
  <section v-if="loveNote" class="relative bg-page pt-4 pb-6 sm:pt-6" aria-label="A note">
    <div class="wrap flex flex-col items-center" data-reveal>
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
@keyframes nudge {
  0%, 88%, 100% { rotate: 0deg; }
  91% { rotate: -2deg; }
  94% { rotate: 2deg; }
  97% { rotate: -1deg; }
}
</style>
