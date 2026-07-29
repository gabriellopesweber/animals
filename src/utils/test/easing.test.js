import { easeInCubic, easeInOutCubic, easeInQuad, easeOutCubic } from '@/utils/easing'

import { describe, expect, it } from 'vitest'

const samples = Array.from({ length: 21 }, (_, i) => i / 20)

describe.each([
  ['easeInOutCubic', easeInOutCubic],
  ['easeOutCubic', easeOutCubic],
  ['easeInCubic', easeInCubic],
  ['easeInQuad', easeInQuad],
])('%s', (_name, ease) => {
  it('is anchored at both ends', () => {
    expect(ease(0)).toBeCloseTo(0)
    expect(ease(1)).toBeCloseTo(1)
  })

  it('never leaves the 0..1 range', () => {
    samples.forEach((t) => {
      expect(ease(t)).toBeGreaterThanOrEqual(0)
      expect(ease(t)).toBeLessThanOrEqual(1)
    })
  })

  it('increases monotonically', () => {
    samples.slice(1).forEach((t, i) => {
      expect(ease(t)).toBeGreaterThan(ease(samples[i]))
    })
  })
})

describe('easeInOutCubic', () => {
  it('is symmetric around the midpoint', () => {
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5)
    expect(easeInOutCubic(0.25) + easeInOutCubic(0.75)).toBeCloseTo(1)
  })
})

describe('easeInQuad', () => {
  it('leaves the gate faster than the cubic, which is why it exists', () => {
    expect(easeInQuad(0.3)).toBeGreaterThan(easeInCubic(0.3) * 2)
  })

  it('still accelerates instead of running at constant speed', () => {
    const early = easeInQuad(0.2) - easeInQuad(0.1)
    const late = easeInQuad(0.9) - easeInQuad(0.8)

    expect(late).toBeGreaterThan(early)
  })
})
