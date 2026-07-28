import { readStoredTheme, resolveInitialTheme, systemTheme, writeStoredTheme } from '@/composables/core/useAppTheme'

import { describe, expect, it } from 'vitest'

const makeStorage = (initial = {}) => {
  const data = { ...initial }
  return {
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => { data[key] = value },
    read: (key) => data[key],
  }
}

const matchMediaReturning = (matches) => () => ({ matches })

describe('readStoredTheme', () => {
  it('reads a persisted theme', () => {
    const storage = makeStorage({ animals_ui: '{"theme":"light"}' })

    expect(readStoredTheme(storage)).toBe('light')
  })

  it('returns null when nothing was persisted', () => {
    expect(readStoredTheme(makeStorage())).toBeNull()
  })

  it('ignores a value that is not a known theme', () => {
    expect(readStoredTheme(makeStorage({ animals_ui: '{"theme":"neon"}' }))).toBeNull()
  })

  it('survives corrupted json instead of throwing', () => {
    expect(readStoredTheme(makeStorage({ animals_ui: 'not json' }))).toBeNull()
  })

  it('survives storage being unavailable', () => {
    expect(readStoredTheme(undefined)).toBeNull()
  })
})

describe('writeStoredTheme', () => {
  it('persists under the project key', () => {
    const storage = makeStorage()

    writeStoredTheme(storage, 'dark')

    expect(JSON.parse(storage.read('animals_ui'))).toEqual({ theme: 'dark' })
  })

  it('does not throw when storage refuses to write', () => {
    const failing = { setItem: () => { throw new Error('quota') } }

    expect(() => writeStoredTheme(failing, 'dark')).not.toThrow()
  })
})

describe('systemTheme', () => {
  it('follows the system preference for light', () => {
    expect(systemTheme(matchMediaReturning(true))).toBe('light')
  })

  it('defaults to dark, which is what the 3D stage was designed for', () => {
    expect(systemTheme(matchMediaReturning(false))).toBe('dark')
    expect(systemTheme(undefined)).toBe('dark')
  })
})

describe('resolveInitialTheme', () => {
  it('prefers the persisted choice over the system preference', () => {
    const theme = resolveInitialTheme({
      storage: makeStorage({ animals_ui: '{"theme":"dark"}' }),
      matchMedia: matchMediaReturning(true),
    })

    expect(theme).toBe('dark')
  })

  it('falls back to the system preference when nothing was chosen yet', () => {
    const theme = resolveInitialTheme({
      storage: makeStorage(),
      matchMedia: matchMediaReturning(true),
    })

    expect(theme).toBe('light')
  })
})
