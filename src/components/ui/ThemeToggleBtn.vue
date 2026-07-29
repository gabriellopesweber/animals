<script setup>
import { computed } from 'vue'
import { mdiWeatherNight, mdiWeatherSunny } from '@mdi/js'

import { useAppTheme } from '@/composables/core/useAppTheme'

const { isDark, toggleTheme } = useAppTheme()

const icon = computed(() => (isDark.value ? mdiWeatherSunny : mdiWeatherNight))
const label = computed(() => (isDark.value ? 'Usar tema claro' : 'Usar tema escuro'))
</script>

<template>
  <v-btn
    class="toggle"
    :icon="icon"
    :aria-label="label"
    :title="label"
    variant="text"
    density="comfortable"
    @click="toggleTheme"
  />
</template>

<style scoped>
.toggle {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 15;
  color: rgb(var(--v-theme-on-background));
}
</style>
