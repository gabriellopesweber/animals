<script setup>
import { mdiChevronDown } from '@mdi/js'
</script>

<template>
  <div class="hint">
    <span class="hint__text">Role para continuar</span>
    <v-icon
      :icon="mdiChevronDown"
      size="20"
      class="hint__icon"
    />
  </div>
</template>

<style scoped>
.hint {
  position: fixed;
  bottom: 1.75rem;
  left: 50%;
  z-index: 10;
  display: grid;
  gap: 0.25rem;
  justify-items: center;
  transform: translateX(-50%);
  color: rgb(var(--v-theme-on-background));
  opacity: 0.55;
  pointer-events: none;
}

.hint__text {
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.hint__icon {
  animation: nudge 2s ease-in-out infinite;
}

@keyframes nudge {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(0.35rem); }
}

@media (prefers-reduced-motion: reduce) {
  .hint__icon {
    animation: none;
  }
}

/* Em retrato a legenda já ocupa o rodapé — a dica só brigaria por espaço. */
@media (max-width: 600px) {
  .hint {
    display: none;
  }
}
</style>
