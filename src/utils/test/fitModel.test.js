import { modelFit, TARGET_HEIGHT } from '@/utils/fitModel'

import { describe, expect, it } from 'vitest'

describe('modelFit', () => {
  it('scales any model to the stage height', () => {
    const { scale } = modelFit({ height: 4 })

    expect(4 * scale).toBeCloseTo(TARGET_HEIGHT)
  })

  it('frames a tiny and a huge model to the same height', () => {
    const fox = modelFit({ height: 2.69 })
    const trex = modelFit({ height: 14.68 })

    expect(2.69 * fox.scale).toBeCloseTo(14.68 * trex.scale)
  })

  it('lets presence suggest the difference in size', () => {
    const plain = modelFit({ height: 4 })
    const imposing = modelFit({ height: 4 }, { presence: 1.3 })

    expect(imposing.scale).toBeCloseTo(plain.scale * 1.3)
  })

  it('puts the feet on the ground when the model sits above its origin', () => {
    const { scale, offsetY } = modelFit({ height: 4, minY: 0.5 })

    expect(0.5 * scale + offsetY).toBeCloseTo(0)
  })

  it('puts the feet on the ground when the model hangs below its origin', () => {
    const { scale, offsetY } = modelFit({ height: 4, minY: -1.3 })

    expect(-1.3 * scale + offsetY).toBeCloseTo(0)
  })

  it('lifts a swimmer clear of the ground', () => {
    const { scale, offsetY } = modelFit({ height: 4, minY: -1.3 }, { lift: 0.8 })

    expect(-1.3 * scale + offsetY).toBeCloseTo(0.8)
  })

  it('does not divide by zero on a degenerate model', () => {
    expect(modelFit({ height: 0 })).toEqual({ scale: 1, offsetY: 0 })
    expect(modelFit({ height: NaN }, { lift: 0.5 })).toEqual({ scale: 1, offsetY: 0.5 })
  })
})
