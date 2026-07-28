import { computed } from 'vue'
import { useTheme } from 'vuetify'

const STORAGE_KEY = 'animals_ui'

export const readStoredTheme = (storage) => {
  try {
    const raw = storage?.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed?.theme === 'dark' || parsed?.theme === 'light' ? parsed.theme : null
  } catch {
    return null
  }
}

export const writeStoredTheme = (storage, theme) => {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify({ theme }))
  } catch {
    // storage indisponível (modo privado, cota) — a preferência apenas não persiste
  }
}

export const systemTheme = (matchMedia) => {
  const query = matchMedia?.('(prefers-color-scheme: light)')
  return query?.matches ? 'light' : 'dark'
}

export const resolveInitialTheme = ({ storage, matchMedia }) =>
  readStoredTheme(storage) ?? systemTheme(matchMedia)

export const useAppTheme = () => {
  const theme = useTheme()

  const isDark = computed(() => theme.current.value.dark)

  const setTheme = (name) => {
    theme.change(name)
    writeStoredTheme(globalThis.localStorage, name)
  }

  const toggleTheme = () => setTheme(isDark.value ? 'light' : 'dark')

  const initTheme = () => {
    theme.change(resolveInitialTheme({
      storage: globalThis.localStorage,
      matchMedia: globalThis.matchMedia?.bind(globalThis),
    }))
  }

  return { isDark, setTheme, toggleTheme, initTheme }
}
