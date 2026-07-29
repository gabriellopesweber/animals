<script setup>
import { useAnimalsExperience } from '@/composables/experience/useAnimalsExperience'

import AnimalCard from '@/components/experience/AnimalCard.vue'
import AnimalNav from '@/components/experience/AnimalNav.vue'
import IntroOverlay from '@/components/experience/IntroOverlay.vue'
import ScrollHint from '@/components/experience/ScrollHint.vue'
import WebGLFallback from '@/components/experience/WebGLFallback.vue'
import ThemeToggleBtn from '@/components/ui/ThemeToggleBtn.vue'

const {
  animals,
  canvas,
  sections,
  index,
  goTo,
  loadProgress,
  isReady,
  loadError,
  isSupported,
  hasStarted,
  start,
} = useAnimalsExperience()
</script>

<template>
  <div class="stage">
    <canvas
      ref="canvas"
      class="stage__canvas"
    />
    <div class="stage__vignette" />

    <WebGLFallback v-if="!isSupported" />
    <ThemeToggleBtn />

    <!-- Só altura: é o scroll destas seções que dirige o palco 3D. -->
    <div
      ref="sections"
      class="stage__scroll"
    >
      <section
        v-for="animal in animals"
        :key="animal.id"
        class="stage__section"
        :aria-label="animal.name"
      />
    </div>

    <div class="stage__cards">
      <AnimalCard
        v-for="(animal, position) in animals"
        :key="animal.id"
        :animal="animal"
        :active="hasStarted && position === index"
      />
    </div>

    <AnimalNav
      v-if="hasStarted"
      :animals="animals"
      :index="index"
      @go="goTo"
    />
    <ScrollHint v-if="hasStarted && index === 0" />

    <IntroOverlay
      v-if="!hasStarted"
      :progress="loadProgress"
      :ready="isReady"
      :failed="Boolean(loadError)"
      @start="start"
    />
  </div>
</template>

<style scoped>
.stage__canvas {
  position: fixed;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  display: block;
}

/* Escurece as bordas para o texto ganhar contraste sem uma caixa opaca por cima do 3D. */
.stage__vignette {
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background:
    radial-gradient(ellipse at 62% 45%, transparent 38%, rgba(0, 0, 0, 0.35) 100%),
    linear-gradient(to top, rgba(0, 0, 0, 0.5), transparent 45%);
}

/* No tema claro o palco é pastel: escurecer as bordas sujaria em vez de dar contraste. */
:global(.v-theme--light) .stage__vignette {
  background:
    radial-gradient(ellipse at 62% 45%, transparent 42%, rgba(255, 255, 255, 0.22) 100%),
    linear-gradient(to top, rgba(255, 255, 255, 0.45), transparent 45%);
}

.stage__scroll {
  position: relative;
  z-index: 2;
}

.stage__section {
  height: 100svh;
}
</style>
