<script setup lang="ts">
/**
 * Lightweight canvas snowfall.
 * - fewer than 120 flakes (scaled down on small screens)
 * - pauses when the tab is hidden or the hero is scrolled out of view
 * - never runs under prefers-reduced-motion
 */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  useDocumentVisibility,
  useElementSize,
  useIntersectionObserver,
  usePreferredReducedMotion,
} from '@vueuse/core'
import { whenIdle } from '../composables/motion'

const props = withDefaults(defineProps<{ enabled?: boolean; max?: number }>(), {
  enabled: true,
  max: 110,
})

const canvas = ref<HTMLCanvasElement | null>(null)
const { width, height } = useElementSize(canvas)
const visibility = useDocumentVisibility()
const reduced = usePreferredReducedMotion()
const inView = ref(true)
useIntersectionObserver(canvas, ([entry]) => {
  inView.value = entry?.isIntersecting ?? true
})

interface Flake {
  x: number
  y: number
  r: number
  vy: number
  sway: number
  phase: number
  a: number
}

let flakes: Flake[] = []
let raf = 0
let last = 0
let ctx: CanvasRenderingContext2D | null = null

function makeFlake(w: number, h: number, anywhere: boolean): Flake {
  const r = 0.8 + Math.random() ** 2 * 2.8
  return {
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : -6,
    r,
    vy: 12 + r * 11 + Math.random() * 8, // px/s, bigger = closer = faster
    sway: 6 + Math.random() * 18,
    phase: Math.random() * Math.PI * 2,
    a: 0.45 + Math.random() * 0.5,
  }
}

function setup() {
  const c = canvas.value
  if (!c || !width.value) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  c.width = Math.round(width.value * dpr)
  c.height = Math.round(height.value * dpr)
  ctx = c.getContext('2d')
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
  const count = Math.min(props.max, 119, Math.round((width.value * height.value) / 9000))
  flakes = Array.from({ length: count }, () => makeFlake(width.value, height.value, true))
}

function frame(t: number) {
  raf = requestAnimationFrame(frame)
  if (!ctx) return
  const dt = Math.min(0.05, (t - (last || t)) / 1000)
  last = t
  const w = width.value
  const h = height.value
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = '#fff'
  for (const f of flakes) {
    f.y += f.vy * dt
    f.phase += dt * 0.8
    const x = f.x + Math.sin(f.phase) * f.sway
    if (f.y > h + 6) Object.assign(f, makeFlake(w, h, false))
    ctx.globalAlpha = f.a
    ctx.beginPath()
    ctx.arc(x, f.y, f.r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function start() {
  if (raf) return
  last = 0
  raf = requestAnimationFrame(frame)
}
function stop() {
  cancelAnimationFrame(raf)
  raf = 0
}

const shouldRun = () =>
  ready.value &&
  props.enabled && reduced.value !== 'reduce' && visibility.value === 'visible' && inView.value

watch([() => props.enabled, reduced, visibility, inView], () => {
  if (shouldRun()) start()
  else {
    stop()
    if (!props.enabled || reduced.value === 'reduce') ctx?.clearRect(0, 0, width.value, height.value)
  }
})

watch([width, height], () => {
  if (!ready.value) return
  setup()
  if (shouldRun()) start()
})

const ready = ref(false)
onMounted(() => {
  // Let first paint and hydration finish before the snow starts.
  whenIdle(() => {
    ready.value = true
    setup()
    if (shouldRun()) start()
  }, 800)
})
onBeforeUnmount(stop)
</script>

<template>
  <canvas
    v-show="enabled && reduced !== 'reduce'"
    ref="canvas"
    class="pointer-events-none absolute inset-0 h-full w-full"
    aria-hidden="true"
  />
</template>
