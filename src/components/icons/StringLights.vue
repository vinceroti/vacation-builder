<script setup lang="ts">
/** A swag of warm string lights. Purely decorative. */
const bulbs = Array.from({ length: 15 }, (_, i) => {
  const t = (i + 0.5) / 15
  const x = 10 + t * 580
  const y = 8 + Math.sin(Math.PI * t) * 22
  return { x, y, accent: i % 5 === 2 }
})
</script>

<template>
  <svg viewBox="0 0 600 50" class="block h-auto w-full" aria-hidden="true" focusable="false">
    <path d="M0 6Q300 62 600 6" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".45" />
    <g v-for="(b, i) in bulbs" :key="i" :transform="`translate(${b.x} ${b.y})`">
      <circle r="9" :fill="b.accent ? 'var(--heart)' : 'var(--glow)'" opacity=".28" class="sl-glow" :style="{ animationDelay: `${(i % 4) * 0.7}s` }" />
      <rect x="-1.6" y="-2" width="3.2" height="3.5" rx=".6" fill="currentColor" opacity=".6" />
      <ellipse cy="5" rx="3.1" ry="4.4" :fill="b.accent ? 'var(--heart)' : 'var(--glow)'" />
    </g>
  </svg>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .sl-glow {
    animation: twinkle 3.2s ease-in-out infinite;
  }
}
@keyframes twinkle {
  50% {
    opacity: 0.08;
  }
}
</style>
