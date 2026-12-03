<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { onKeyStroke, useScrollLock, useSwipe } from '@vueuse/core'
import type { Photo } from '../composables/usePhotos'
import TripIcon from './icons/TripIcon.vue'

const props = defineProps<{ photos: Photo[]; index: number }>()
const emit = defineEmits<{ close: []; 'update:index': [number] }>()

const dialog = ref<HTMLElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)
const stage = ref<HTMLElement | null>(null)
const photo = computed(() => props.photos[props.index])
const many = computed(() => props.photos.length > 1)

const go = (d: number) => {
  if (!many.value) return
  emit('update:index', (props.index + d + props.photos.length) % props.photos.length)
}

// Keyboard
onKeyStroke('Escape', () => emit('close'))
onKeyStroke('ArrowRight', () => go(1))
onKeyStroke('ArrowLeft', () => go(-1))

// Swipe
const { direction, lengthX } = useSwipe(stage, {
  threshold: 40,
  onSwipeEnd() {
    if (Math.abs(lengthX.value) < 50) return
    if (direction.value === 'left') go(1)
    else if (direction.value === 'right') go(-1)
  },
})

// Scroll lock + focus management
const lock = useScrollLock(typeof document !== 'undefined' ? document.body : null)
let opener: HTMLElement | null = null
onMounted(() => {
  opener = document.activeElement as HTMLElement | null
  lock.value = true
  nextTick(() => closeBtn.value?.focus())
})
onBeforeUnmount(() => {
  lock.value = false
  opener?.focus()
})

function trap(e: KeyboardEvent) {
  if (e.key !== 'Tab' || !dialog.value) return
  const f = dialog.value.querySelectorAll<HTMLElement>('button')
  const first = f[0]
  const last = f[f.length - 1]
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}

// Preload neighbours
watch(
  () => props.index,
  (i) => {
    for (const d of [1, -1]) {
      const p = props.photos[(i + d + props.photos.length) % props.photos.length]
      if (p) new Image().src = p.src
    }
  },
  { immediate: true },
)
</script>

<template>
  <div
    ref="dialog"
    class="fixed inset-0 z-50 flex flex-col bg-night-900/95 text-snow backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    :aria-label="`Photo ${index + 1} of ${photos.length}`"
    @keydown="trap"
  >
    <div class="flex items-center justify-between gap-3 px-3 pt-3 sm:px-5 sm:pt-4">
      <p class="pl-2 text-sm font-medium tabular-nums text-snow/80">{{ index + 1 }} / {{ photos.length }}</p>
      <button
        ref="closeBtn"
        type="button"
        class="tap flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
        aria-label="Close photo"
        @click="emit('close')"
      >
        <TripIcon name="close" />
      </button>
    </div>

    <div
      ref="stage"
      class="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center px-2 py-3 sm:px-20"
      @click.self="emit('close')"
    >
      <Transition name="lb" mode="out-in">
        <figure :key="photo.src" class="flex max-h-full max-w-full flex-col items-center">
          <img
            :src="photo.src"
            :alt="photo.alt"
            :width="photo.w"
            :height="photo.h"
            class="max-h-[calc(100svh-9rem)] w-auto max-w-full rounded-lg object-contain shadow-2xl select-none"
            draggable="false"
          />
          <figcaption v-if="photo.caption || photo.day || photo.when" class="mt-3 px-4 text-center text-snow/90">
            <span v-if="photo.day || photo.when" class="mr-2 rounded-full border border-white/25 px-2 py-0.5 text-xs font-semibold">{{ photo.day ?? photo.when }}</span><span class="script text-2xl">{{ photo.caption }}</span>
          </figcaption>
        </figure>
      </Transition>

      <template v-if="many">
        <button
          type="button"
          class="tap absolute top-1/2 left-2 hidden -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 sm:flex"
          aria-label="Previous photo"
          @click="go(-1)"
        >
          <TripIcon name="chev-left" />
        </button>
        <button
          type="button"
          class="tap absolute top-1/2 right-2 hidden -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 sm:flex"
          aria-label="Next photo"
          @click="go(1)"
        >
          <TripIcon name="chev-right" />
        </button>
      </template>
    </div>

    <p v-if="many" class="pb-4 text-center text-xs text-snow/60 sm:hidden">Swipe for more</p>
  </div>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .lb-enter-active,
  .lb-leave-active {
    transition: opacity 0.2s ease;
  }
  .lb-enter-from,
  .lb-leave-to {
    opacity: 0;
  }
}
</style>
