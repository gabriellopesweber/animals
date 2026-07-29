import { atHome, openness, passBaton, spreadFor } from '@/utils/choreography'

import { describe, expect, it } from 'vitest'

const samples = Array.from({ length: 41 }, (_, i) => i / 40)
const distanceOf = (pose) => Math.hypot(pose.x, pose.z)

/** `toMatchObject` distingue -0 de 0; aqui o sinal do zero não quer dizer nada. */
const expectAtRest = (pose) => {
  expect(pose.x).toBeCloseTo(0)
  expect(pose.z).toBeCloseTo(0)
  expect(pose.turn).toBeCloseTo(0)
  expect(pose.scale).toBeCloseTo(1)
  expect(pose.opacity).toBeCloseTo(1)
  expect(pose.moving).toBeCloseTo(0)
}

describe('atHome', () => {
  it('is centred, square and still', () => {
    expectAtRest(atHome())
  })
})

describe('passBaton', () => {
  it('starts with the outgoing animal at home and the incoming one out of sight', () => {
    const { leaving, arriving } = passBaton(0)

    expectAtRest(leaving)
    expect(arriving.opacity).toBe(0)
    expect(distanceOf(arriving)).toBeGreaterThan(3)
  })

  it('ends with them swapped', () => {
    const { leaving, arriving } = passBaton(1)

    expectAtRest(arriving)
    expect(leaving.opacity).toBe(0)
    expect(distanceOf(leaving)).toBeGreaterThan(3)
  })

  it('sends them to opposite sides', () => {
    const { leaving, arriving } = passBaton(0.5)

    expect(leaving.x).toBeLessThan(0)
    expect(arriving.x).toBeGreaterThan(0)
  })

  it('pushes both away from the camera on the way, never in front of it', () => {
    samples.forEach((t) => {
      const { leaving, arriving } = passBaton(t)
      expect(leaving.z).toBeLessThanOrEqual(0)
      expect(arriving.z).toBeLessThanOrEqual(0)
    })
  })

  it('never lets the stage go empty: someone is always visible', () => {
    samples.forEach((t) => {
      const { leaving, arriving } = passBaton(t)
      expect(Math.max(leaving.opacity, arriving.opacity)).toBeGreaterThan(0.5)
    })
  })

  it('overlaps them in the middle, which is what makes it a handoff', () => {
    const { leaving, arriving } = passBaton(0.5)

    expect(leaving.opacity).toBeGreaterThan(0)
    expect(arriving.opacity).toBeGreaterThan(0)
  })

  it('keeps them apart while both are on stage, so they never intersect', () => {
    samples
      .map((t) => passBaton(t))
      .filter(({ leaving, arriving }) => leaving.opacity > 0.05 && arriving.opacity > 0.05)
      .forEach(({ leaving, arriving }) => {
        const apart = Math.hypot(leaving.x - arriving.x, leaving.z - arriving.z)
        expect(apart).toBeGreaterThan(3.2)
      })
  })

  it('moves each animal outward without ever doubling back', () => {
    const leavingPath = samples.map((t) => distanceOf(passBaton(t).leaving))
    const arrivingPath = samples.map((t) => distanceOf(passBaton(t).arriving))

    expect(leavingPath).toEqual([...leavingPath].sort((a, b) => a - b))
    expect(arrivingPath).toEqual([...arrivingPath].sort((a, b) => b - a))
  })

  it('accelerates the departure and decelerates the arrival', () => {
    const step = 0.02
    const departureEarly = distanceOf(passBaton(step).leaving)
    const departureLate = distanceOf(passBaton(0.7).leaving) - distanceOf(passBaton(0.7 - step).leaving)

    const arrivalEarly = distanceOf(passBaton(0.28).arriving) - distanceOf(passBaton(0.28 + step).arriving)
    const arrivalLate = distanceOf(passBaton(1 - step).arriving) - distanceOf(passBaton(1).arriving)

    expect(departureLate).toBeGreaterThan(departureEarly)
    expect(arrivalEarly).toBeGreaterThan(arrivalLate)
  })

  it('walks only while travelling, so the legs match the movement', () => {
    expect(passBaton(0).leaving.moving).toBeCloseTo(0)
    expect(passBaton(1).arriving.moving).toBeCloseTo(0)
    expect(passBaton(0.5).leaving.moving).toBeGreaterThan(0.9)
  })

  it('keeps every value in a range the stage can apply', () => {
    samples.forEach((t) => {
      Object.values(passBaton(t)).forEach((pose) => {
        expect(pose.opacity).toBeGreaterThanOrEqual(0)
        expect(pose.opacity).toBeLessThanOrEqual(1)
        expect(pose.moving).toBeGreaterThanOrEqual(0)
        expect(pose.moving).toBeLessThanOrEqual(1)
        expect(pose.scale).toBeGreaterThan(0.9)
        expect(pose.scale).toBeLessThanOrEqual(1)
      })
    })
  })

  it('clamps progress that ran past the ends', () => {
    expect(passBaton(-3)).toEqual(passBaton(0))
    expect(passBaton(9)).toEqual(passBaton(1))
  })
})

describe('spreadFor', () => {
  it('uses the full sideways travel on a wide screen', () => {
    expect(spreadFor(1.9)).toBe(1)
  })

  it('reins it in on a narrow one', () => {
    expect(spreadFor(0.46)).toBeLessThan(0.5)
  })

  it('never collapses the travel to nothing', () => {
    expect(spreadFor(0.1)).toBeGreaterThan(0.3)
  })
})

describe('passBaton with a narrow screen', () => {
  const halfWidthOf = (aspect) => {
    const spread = spreadFor(aspect)
    return Math.max(...samples.flatMap((t) => {
      const { leaving, arriving } = passBaton(t, spread)
      return [leaving, arriving]
        .filter((pose) => pose.opacity > 0.15)
        .map((pose) => Math.abs(pose.x))
    }))
  }

  it('keeps a visible animal within reach of a portrait frame', () => {
    // Em retrato o palco enquadra 5.2 de largura: metade é 2.6. Se um animal
    // ainda visível estiver além disso, a tela fica vazia no meio da troca.
    expect(halfWidthOf(0.46)).toBeLessThan(2.6)
  })

  it('still lets a wide screen use the whole stage', () => {
    expect(halfWidthOf(1.9)).toBeGreaterThan(halfWidthOf(0.46))
  })
})

describe('openness', () => {
  it('is shut at both ends and widest in the middle', () => {
    expect(openness(0)).toBeCloseTo(0)
    expect(openness(1)).toBeCloseTo(0)
    expect(openness(0.5)).toBeCloseTo(1)
  })
})
