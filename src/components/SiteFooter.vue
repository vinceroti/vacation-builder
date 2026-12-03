<script setup lang="ts">
import TripIcon from './icons/TripIcon.vue'
import SnowCap from './SnowCap.vue'
import Doodle from './icons/Doodle.vue'
import PetPeek from './icons/PetPeek.vue'
import { copy, pet, t, trip } from '../lib/trip'
</script>

<template>
  <footer class="relative bg-brand text-snow dark:bg-night-900">
    <SnowCap color="var(--brand)" class="dark:hidden" />
    <SnowCap color="var(--night-900)" class="hidden dark:block" />
    <PetPeek v-if="pet" :size="70" sweater class="absolute -top-[46px] right-[12%] z-10 sm:right-[18%]" />
    <div class="wrap flex flex-col items-center gap-4 py-14 text-center">
      <div class="flex items-end gap-3">
        <Doodle :name="t.accent" :size="22" class="mb-1 -rotate-12 text-heart-300" />
        <TripIcon name="pin" :size="30" class="text-brand-300" />
        <Doodle :name="t.accent" :size="22" class="mb-1 rotate-12 text-heart-300" />
      </div>
      <p class="script text-2xl text-glow-200">{{ copy.footerLine }}</p>
      <p class="font-display text-xl">
        {{ t.everyoneLine }}
        <span class="text-glow" aria-hidden="true"> · </span><span class="sr-only">,</span>
        {{ trip.title }}
        <span class="text-glow" aria-hidden="true"> · </span><span class="sr-only">,</span>
        {{ copy.footerWhen }}
      </p>
      <p class="text-xs tracking-wide text-snow/60">{{ copy.footerSmall }}</p>
    </div>
  </footer>
</template>
