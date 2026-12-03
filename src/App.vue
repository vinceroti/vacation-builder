<script setup lang="ts">
import { onMounted } from 'vue'
import HeroScene from './components/HeroScene.vue'
import GlanceCards from './components/GlanceCards.vue'
import Itinerary from './components/Itinerary.vue'
import KnowBeforeYouGo from './components/KnowBeforeYouGo.vue'
import PhotoGallery from './components/PhotoGallery.vue'
import LoveNote from './components/LoveNote.vue'
import MemoriesOfUs from './components/MemoriesOfUs.vue'
import SiteFooter from './components/SiteFooter.vue'
import { setupMotion } from './composables/motion'

onMounted(() => setupMotion(document.getElementById('top')))
</script>

<template>
  <a
    href="#main"
    class="sr-only z-50 rounded-full bg-brand px-5 py-3 font-semibold text-snow focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
  >
    Skip to the plan
  </a>
  <HeroScene />
  <main id="main" tabindex="-1" class="outline-none">
    <LoveNote />
    <GlanceCards />
    <Itinerary />
    <KnowBeforeYouGo />
    <MemoriesOfUs />
    <PhotoGallery />
  </main>
  <SiteFooter />
</template>
