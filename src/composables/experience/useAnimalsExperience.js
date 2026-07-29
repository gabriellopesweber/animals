import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { useDisplay } from 'vuetify'

import { useAppTheme } from '@/composables/core/useAppTheme'
import { useReducedMotion } from '@/composables/core/useReducedMotion'
import { animals } from '@/data/animals'

import { useAnimalStage } from './useAnimalStage'
import { useModelLoader } from './useModelLoader'
import { useScrollProgress } from './useScrollProgress'
import { useThreeScene } from './useThreeScene'

const supportsWebGL = () => {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'))
  } catch {
    return false
  }
}

/**
 * Orquestrador: instancia as filiações, fia o estado entre elas e devolve uma
 * API plana para a view. Não tem regra própria além do fio.
 */
export const useAnimalsExperience = () => {
  const { mobile } = useDisplay()
  const { isDark } = useAppTheme()
  const { prefersReducedMotion } = useReducedMotion()

  const canvas = shallowRef(null)
  const hasStarted = ref(false)
  const isSupported = ref(true)

  const scene = useThreeScene({ mobile: mobile.value })
  const loader = useModelLoader(animals)
  const scroll = useScrollProgress({ count: animals.length })
  const stage = useAnimalStage({
    scene: scene.scene,
    camera: scene.camera,
    lights: scene.lights,
    animals,
    reducedMotion: prefersReducedMotion,
    isDark,
  })

  const current = computed(() => animals[scroll.index.value] ?? animals[0])

  const start = () => {
    hasStarted.value = true
    globalThis.scrollTo({ top: 0 })
  }

  onMounted(async () => {
    isSupported.value = supportsWebGL()
    if (!isSupported.value || !canvas.value) return

    scene.mount(canvas.value)
    await loader.loadAll()
    if (loader.error.value) return

    stage.build(loader.models.value)
    scene.onFrame((delta, elapsed) => stage.sync(scroll.progress, delta, elapsed))
    scene.start()
  })

  onUnmounted(stage.dispose)

  return {
    animals,
    canvas,
    sections: scroll.container,
    index: scroll.index,
    current,
    goTo: scroll.goTo,
    loadProgress: loader.progress,
    isReady: loader.isLoaded,
    loadError: loader.error,
    isSupported,
    hasStarted,
    start,
  }
}
