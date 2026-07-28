import { onUnmounted, ref } from 'vue'

const QUERY = '(prefers-reduced-motion: reduce)'

export const useReducedMotion = () => {
  const query = globalThis.matchMedia?.(QUERY)
  const prefersReducedMotion = ref(Boolean(query?.matches))

  const onChange = (event) => {
    prefersReducedMotion.value = event.matches
  }

  query?.addEventListener('change', onChange)

  onUnmounted(() => query?.removeEventListener('change', onChange))

  return { prefersReducedMotion }
}
