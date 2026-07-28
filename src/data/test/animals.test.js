import { animals } from '@/data/animals'

import { describe, expect, it } from 'vitest'

const HEX = /^#[0-9a-f]{6}$/i

describe('animals data', () => {
  it('has more than one animal, otherwise there is nothing to scroll through', () => {
    expect(animals.length).toBeGreaterThan(1)
  })

  it('has unique ids', () => {
    const ids = animals.map((animal) => animal.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(animals.map((animal) => [animal.id, animal]))('%s is fully described', (_id, animal) => {
    expect(animal.name).toBeTruthy()
    expect(animal.scientificName).toBeTruthy()
    expect(animal.habitat).toBeTruthy()
    expect(animal.chapter).toBeTruthy()
    expect(animal.facts.length).toBeGreaterThan(0)
  })

  it.each(animals.map((animal) => [animal.id, animal]))('%s points at a relative model path', (_id, animal) => {
    expect(animal.model).toMatch(/^models\/.+\.glb$/)
    expect(animal.model.startsWith('/')).toBe(false)
  })

  it.each(animals.map((animal) => [animal.id, animal]))('%s has a usable palette', (_id, animal) => {
    expect(animal.palette.bg).toMatch(HEX)
    expect(animal.palette.light).toMatch(HEX)
    expect(animal.palette.accent).toMatch(HEX)
  })

  it.each(animals.map((animal) => [animal.id, animal]))('%s declares clip candidates', (_id, animal) => {
    expect(animal.clips.idle.length).toBeGreaterThan(0)
    expect(animal.clips.move.length).toBeGreaterThan(0)
  })

  it.each(animals.map((animal) => [animal.id, animal]))('%s places the camera', (_id, animal) => {
    expect(animal.camera.position).toHaveLength(3)
    expect(animal.camera.lookAt).toHaveLength(3)
    expect(animal.scale).toBeGreaterThan(0)
  })
})
