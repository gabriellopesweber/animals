<script setup>
import { useAppTheme } from '@/composables/core/useAppTheme'

import HomeView from '@/views/HomeView.vue'

const { initTheme } = useAppTheme()

initTheme()
</script>

<template>
  <v-app>
    <HomeView />
  </v-app>
</template>
