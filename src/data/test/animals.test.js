import { readdirSync } from 'node:fs'
import { join } from 'node:path'

import { animals } from '@/data/animals'

import { describe, expect, it } from 'vitest'

const HEX = /^#[0-9a-f]{6}$/i
const each = animals.map((animal) => [animal.id, animal])

describe('animals data', () => {
  it('has more than one animal, otherwise there is nothing to scroll through', () => {
    expect(animals.length).toBeGreaterThan(1)
  })

  it('has unique ids', () => {
    const ids = animals.map((animal) => animal.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('keeps each chapter contiguous, so the journey never doubles back', () => {
    const chapters = animals.map((animal) => animal.chapter)
    const firstSeen = chapters.map((chapter) => chapters.indexOf(chapter))

    expect(firstSeen).toEqual([...firstSeen].sort((a, b) => a - b))
  })

  it.each(each)('%s is fully described', (_id, animal) => {
    expect(animal.name).toBeTruthy()
    expect(animal.scientificName).toBeTruthy()
    expect(animal.habitat).toBeTruthy()
    expect(animal.chapter).toBeTruthy()
    expect(animal.facts.length).toBeGreaterThan(0)
  })

  it.each(each)('%s points at a relative model path', (_id, animal) => {
    expect(animal.model).toMatch(/^models\/.+\.glb$/)
    expect(animal.model.startsWith('/')).toBe(false)
  })

  it.each(each)('%s has a usable palette', (_id, animal) => {
    expect(animal.palette.bg).toMatch(HEX)
    expect(animal.palette.light).toMatch(HEX)
    expect(animal.palette.accent).toMatch(HEX)
  })

  it.each(each)('%s claims a valid share of the stage', (_id, animal) => {
    expect(animal.presence).toBeGreaterThan(0.5)
    expect(animal.presence).toBeLessThanOrEqual(1)
  })

  it.each(each)('%s is turned side-on enough to be framed by its length', (_id, animal) => {
    expect(Math.abs(animal.rotationY)).toBeGreaterThan(0.7)
  })
})

describe('animals data against the shipped models', () => {
  const files = new Set(readdirSync(join(process.cwd(), 'public', 'models')))

  it.each(each)('%s has its .glb in public/models', (_id, animal) => {
    expect(files).toContain(animal.model.replace('models/', ''))
  })
})
