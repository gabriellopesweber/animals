import { pickClip } from '@/utils/clips'

import { describe, expect, it } from 'vitest'

const makeClips = (...names) => names.map((name) => ({ name }))

describe('pickClip', () => {
  it('finds a clip ignoring case', () => {
    const clips = makeClips('idle', 'gallop')

    expect(pickClip(clips, ['Idle'])).toBe(clips[0])
  })

  it('honours the order of preference', () => {
    const clips = makeClips('Walk', 'Run', 'Gallop')

    expect(pickClip(clips, ['Gallop', 'Run', 'Walk'])).toBe(clips[2])
    expect(pickClip(clips, ['Run', 'Gallop'])).toBe(clips[1])
  })

  it('prefers an exact match over a partial one further down the list', () => {
    const clips = makeClips('Gallop_Slow', 'Run')

    expect(pickClip(clips, ['Gallop', 'Run'])).toBe(clips[1])
  })

  it('falls back to a partial match when nothing matches exactly', () => {
    const clips = makeClips('Armature|Idle_2')

    expect(pickClip(clips, ['Idle'])).toBe(clips[0])
  })

  it('falls back to the first clip when no candidate matches', () => {
    const clips = makeClips('Death', 'Attack')

    expect(pickClip(clips, ['Idle', 'Walk'])).toBe(clips[0])
  })

  it('returns null when there is nothing to pick', () => {
    expect(pickClip([], ['Idle'])).toBeNull()
    expect(pickClip(undefined, ['Idle'])).toBeNull()
  })

  it('returns the first clip when no candidates are given', () => {
    const clips = makeClips('Idle')

    expect(pickClip(clips)).toBe(clips[0])
  })
})
