<script setup>
import { mdiCubeOutline } from '@mdi/js'
</script>

<template>
  <div class="fallback">
    <v-icon
      :icon="mdiCubeOutline"
      size="20"
    />
    <p class="fallback__text">
      Este navegador não tem WebGL, então os animais não aparecem em 3D.
      O conteúdo abaixo continua disponível.
    </p>
  </div>
</template>

<style scoped>
.fallback {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 15;
  display: flex;
  gap: 0.75rem;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 1.25rem;
  background: rgb(var(--v-theme-surface-container-high));
  color: rgb(var(--v-theme-on-surface));
}

.fallback__text {
  margin: 0;
  font-size: 0.85rem;
}
</style>
