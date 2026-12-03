<script setup lang="ts">
/**
 * A soft snow drift that sits on the top edge of a section,
 * drawn in that section's own background colour.
 */
withDefaults(defineProps<{ color?: string; edge?: 'top' | 'bottom' }>(), {
  color: 'var(--page)',
  edge: 'top',
})
</script>

<template>
  <svg
    class="pointer-events-none absolute inset-x-0 block h-7 w-full"
    :class="edge === 'top' ? '-top-[27px]' : '-bottom-px'"
    viewBox="0 0 1440 28"
    preserveAspectRatio="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M0 28V16C60 10 110 6 170 10S270 20 330 16 430 4 520 6 640 18 720 16 840 4 930 6 1040 18 1120 14 1230 4 1320 8 1400 16 1440 14V28Z"
      :style="{ fill: color }"
    />
    <path
      d="M0 16C60 10 110 6 170 10S270 20 330 16 430 4 520 6 640 18 720 16 840 4 930 6 1040 18 1120 14 1230 4 1320 8 1400 16 1440 14"
      fill="none"
      stroke="#fff"
      stroke-width="2"
      opacity=".7"
      vector-effect="non-scaling-stroke"
    />
  </svg>
</template>
