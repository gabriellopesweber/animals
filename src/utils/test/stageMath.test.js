import { clamp, damp, lerp, sectionProgress } from '@/utils/stageMath'

import { describe, expect, it } from 'vitest'

describe('clamp', () => {
  it('keeps a value inside the range', () => {
    expect(clamp(5, 0, 10)).toBe(5)
  })

  it('cuts at both ends', () => {
    expect(clamp(-3, 0, 10)).toBe(0)
    expect(clamp(42, 0, 10)).toBe(10)
  })
})

describe('lerp', () => {
  it('returns the ends at t 0 and 1', () => {
    expect(lerp(10, 20, 0)).toBe(10)
    expect(lerp(10, 20, 1)).toBe(20)
  })

  it('interpolates in between', () => {
    expect(lerp(10, 20, 0.25)).toBe(12.5)
  })
})

describe('damp', () => {
  it('does not move when no time has passed', () => {
    expect(damp(0, 100, 5, 0)).toBe(0)
  })

  it('moves towards the target without overshooting', () => {
    const next = damp(0, 100, 5, 0.016)

    expect(next).toBeGreaterThan(0)
    expect(next).toBeLessThan(100)
  })

  it('converges to the target over time', () => {
    let value = 0
    for (let i = 0; i < 500; i += 1) value = damp(value, 100, 5, 0.016)

    expect(value).toBeCloseTo(100, 3)
  })

  it('is framerate independent: one 16ms step equals two 8ms steps', () => {
    const single = damp(0, 100, 5, 0.016)
    const halved = damp(damp(0, 100, 5, 0.008), 100, 5, 0.008)

    expect(halved).toBeCloseTo(single, 10)
  })
})

describe('sectionProgress', () => {
  const vh = 800
  const count = 4

  it('starts focused on the first animal', () => {
    expect(sectionProgress(0, vh, count)).toEqual({
      from: 0, to: 1, t: 0, index: 0, global: 0,
    })
  })

  it('reports the blend between two animals mid-transition', () => {
    const result = sectionProgress(vh * 1.5, vh, count)

    expect(result.from).toBe(1)
    expect(result.to).toBe(2)
    expect(result.t).toBeCloseTo(0.5)
  })

  it('snaps to a single animal at a section boundary', () => {
    const result = sectionProgress(vh * 2, vh, count)

    expect(result).toMatchObject({ from: 2, to: 3, t: 0, index: 2 })
  })

  it('ends on the last animal with the transition finished', () => {
    const result = sectionProgress(vh * (count - 1), vh, count)

    expect(result).toMatchObject({ from: 3, to: 3, t: 0, index: 3, global: 1 })
  })

  it('clamps overscroll past the end', () => {
    expect(sectionProgress(vh * 99, vh, count)).toMatchObject({ from: 3, to: 3, t: 0 })
  })

  it('clamps negative scroll from bounce', () => {
    expect(sectionProgress(-500, vh, count)).toMatchObject({ from: 0, t: 0, global: 0 })
  })

  it('rounds index to the nearest animal', () => {
    expect(sectionProgress(vh * 0.4, vh, count).index).toBe(0)
    expect(sectionProgress(vh * 0.6, vh, count).index).toBe(1)
  })

  it('does not divide by zero with a single animal', () => {
    expect(sectionProgress(1200, vh, 1)).toEqual({
      from: 0, to: 0, t: 0, index: 0, global: 0,
    })
  })

  it('survives a viewport height of zero', () => {
    expect(sectionProgress(500, 0, count)).toMatchObject({ from: 0, t: 0 })
  })
})
