import { cameraDistance, cameraLookY, modelFit, STAGE } from '@/utils/fitModel'

import { describe, expect, it } from 'vitest'

/** Quanto o modelo ocupa na horizontal da tela depois de girado. */
const across = ({ width, depth }, rotationY) =>
  Math.abs(width * Math.cos(rotationY)) + Math.abs(depth * Math.sin(rotationY))

const FOX = { width: 1.12, height: 2.69, depth: 5.59 }
const TREX = { width: 7.96, height: 14.68, depth: 30.87 }
const SIDE_ON = -1.15

describe('modelFit', () => {
  it('never lets a model overflow the stage box', () => {
    const { scale } = modelFit(TREX, { rotationY: SIDE_ON })

    expect(TREX.height * scale).toBeLessThanOrEqual(STAGE.height + 1e-9)
    expect(across(TREX, SIDE_ON) * scale).toBeLessThanOrEqual(STAGE.width + 1e-9)
  })

  it('frames a compact and an elongated animal to the same footprint', () => {
    const fox = modelFit(FOX, { rotationY: SIDE_ON })
    const trex = modelFit(TREX, { rotationY: SIDE_ON })

    expect(across(TREX, SIDE_ON) * trex.scale).toBeCloseTo(across(FOX, SIDE_ON) * fox.scale, 1)
  })

  it('is limited by height when the model is tall and narrow', () => {
    const { scale } = modelFit({ width: 1, height: 10, depth: 1 }, { rotationY: 0 })

    expect(10 * scale).toBeCloseTo(STAGE.height)
  })

  it('is limited by width when the model is long and low', () => {
    const { scale } = modelFit({ width: 1, height: 1, depth: 40 }, { rotationY: -Math.PI / 2 })

    expect(40 * scale).toBeCloseTo(STAGE.width)
  })

  it('shrinks as the model turns its length towards the camera', () => {
    const sideOn = modelFit(TREX, { rotationY: -Math.PI / 2 }).scale
    const angled = modelFit(TREX, { rotationY: -0.5 }).scale

    expect(angled).toBeGreaterThan(sideOn)
  })

  it('lets presence shrink an animal that should feel smaller', () => {
    const full = modelFit(FOX, { rotationY: SIDE_ON })
    const modest = modelFit(FOX, { rotationY: SIDE_ON, presence: 0.7 })

    expect(modest.scale).toBeCloseTo(full.scale * 0.7)
  })

  it('refuses a presence above 1, which would break the framing it guarantees', () => {
    const full = modelFit(TREX, { rotationY: SIDE_ON })
    const greedy = modelFit(TREX, { rotationY: SIDE_ON, presence: 3 })

    expect(greedy.scale).toBe(full.scale)
    expect(TREX.height * greedy.scale).toBeLessThanOrEqual(STAGE.height + 1e-9)
  })

  it('puts the feet on the ground whichever side of the origin they start', () => {
    const above = modelFit({ ...FOX, minY: 0.5 })
    const below = modelFit({ ...FOX, minY: -1.3 })

    expect(0.5 * above.scale + above.offsetY).toBeCloseTo(0)
    expect(-1.3 * below.scale + below.offsetY).toBeCloseTo(0)
  })

  it('lifts a swimmer clear of the ground', () => {
    const { scale, offsetY } = modelFit({ ...FOX, minY: -1.3 }, { lift: 0.8 })

    expect(-1.3 * scale + offsetY).toBeCloseTo(0.8)
  })

  it('does not divide by zero on a degenerate model', () => {
    expect(modelFit({ height: 0 })).toEqual({ scale: 1, offsetY: 0 })
    expect(modelFit({ height: NaN }, { lift: 0.5 })).toEqual({ scale: 1, offsetY: 0.5 })
  })

  it('survives a model with no horizontal extent', () => {
    const { scale } = modelFit({ width: 0, height: 4, depth: 0 })

    expect(Number.isFinite(scale)).toBe(true)
    expect(4 * scale).toBeCloseTo(STAGE.height)
  })
})

/** Metade da altura visível a uma dada distância, para uma câmera em perspectiva. */
const halfViewHeight = (fov, distance) => Math.tan((fov * Math.PI) / 360) * distance

describe('cameraDistance', () => {
  const fov = 38

  it.each([
    ['desktop widescreen', 1.9],
    ['tablet', 1.33],
    ['quadrado', 1],
    ['celular em retrato', 0.46],
    ['retrato estreito', 0.3],
  ])('fits the whole stage on %s', (_name, aspect) => {
    const distance = cameraDistance({ fov, aspect })
    const visibleHeight = halfViewHeight(fov, distance) * 2

    expect(visibleHeight).toBeGreaterThanOrEqual(STAGE.height)
    expect(visibleHeight * aspect).toBeGreaterThanOrEqual(STAGE.width)
  })

  it('backs away as the viewport gets narrower', () => {
    const wide = cameraDistance({ fov, aspect: 1.9 })
    const narrow = cameraDistance({ fov, aspect: 0.46 })

    expect(narrow).toBeGreaterThan(wide)
  })

  it('does not blow up on a zero-width viewport', () => {
    expect(Number.isFinite(cameraDistance({ fov, aspect: 0 }))).toBe(true)
  })
})

describe('cameraLookY', () => {
  it('aims lower in portrait so the caption and the animal stop competing', () => {
    expect(cameraLookY(0.46)).toBeLessThan(cameraLookY(1.9))
  })
})
