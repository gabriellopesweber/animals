/**
 * Baixa os modelos do manifesto, poda os clipes que a cena não usa e grava
 * em public/models/.
 *
 * Os .glb ficam versionados — isto aqui existe para documentar a procedência
 * e permitir regerar. Rodar: `pnpm models:fetch`.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { models } from './models.manifest.mjs'

const GLB_MAGIC = 0x46546c67
const CHUNK_JSON = 0x4e4f534a
const CHUNK_BIN = 0x004e4942

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'models')

const pad4 = (n) => (n + 3) & ~3
const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`

/** O nome real do clipe é o último segmento: `Fish_Armature|Swimming_Fast` -> `Swimming_Fast`. */
const clipName = (name) => name.split('|').pop()

const readGlb = (buf) => {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength)
  if (view.getUint32(0, true) !== GLB_MAGIC) throw new Error('não é um .glb')

  let offset = 12
  let json = null
  let bin = Buffer.alloc(0)

  while (offset + 8 <= buf.byteLength) {
    const length = view.getUint32(offset, true)
    const type = view.getUint32(offset + 4, true)
    const data = buf.subarray(offset + 8, offset + 8 + length)
    if (type === CHUNK_JSON) json = JSON.parse(new TextDecoder().decode(data))
    if (type === CHUNK_BIN) bin = data
    offset += 8 + pad4(length)
  }

  if (!json) throw new Error('glb sem chunk JSON')
  return { json, bin }
}

const writeGlb = (json, bin) => {
  const jsonChunk = Buffer.from(new TextEncoder().encode(JSON.stringify(json)))
  const jsonPadded = Buffer.concat([jsonChunk, Buffer.alloc(pad4(jsonChunk.length) - jsonChunk.length, 0x20)])
  const binPadded = Buffer.concat([bin, Buffer.alloc(pad4(bin.length) - bin.length)])

  const header = Buffer.alloc(12)
  header.writeUInt32LE(GLB_MAGIC, 0)
  header.writeUInt32LE(2, 4)
  header.writeUInt32LE(12 + 8 + jsonPadded.length + 8 + binPadded.length, 8)

  const chunkHeader = (length, type) => {
    const buf = Buffer.alloc(8)
    buf.writeUInt32LE(length, 0)
    buf.writeUInt32LE(type, 4)
    return buf
  }

  return Buffer.concat([
    header,
    chunkHeader(jsonPadded.length, CHUNK_JSON),
    jsonPadded,
    chunkHeader(binPadded.length, CHUNK_BIN),
    binPadded,
  ])
}

const selectClips = (animations, wanted) => {
  const taken = new Set()

  return Object.entries(wanted).flatMap(([source, canonical]) => {
    const target = source.toLowerCase()
    const match = animations.find((a) => !taken.has(a) && clipName(a.name).toLowerCase() === target)
      ?? animations.find((a) => !taken.has(a) && clipName(a.name).toLowerCase().includes(target))

    if (!match) {
      console.warn(`  ! clipe "${source}" não encontrado`)
      return []
    }

    taken.add(match)
    return [{ ...match, name: canonical }]
  })
}

/** Mantém só os clipes pedidos e descarta accessor/bufferView órfão, reempacotando o binário. */
const prune = (json, bin, wanted) => {
  json.animations = selectClips(json.animations ?? [], wanted)

  const accessors = new Set()
  const use = (index) => { if (index !== undefined && index !== null) accessors.add(index) }

  for (const mesh of json.meshes ?? []) {
    for (const primitive of mesh.primitives ?? []) {
      use(primitive.indices)
      Object.values(primitive.attributes ?? {}).forEach(use)
      for (const target of primitive.targets ?? []) Object.values(target).forEach(use)
    }
  }
  for (const skin of json.skins ?? []) use(skin.inverseBindMatrices)
  for (const animation of json.animations) {
    for (const sampler of animation.samplers ?? []) { use(sampler.input); use(sampler.output) }
  }

  const accessorIds = [...accessors].sort((a, b) => a - b)
  const accessorMap = new Map(accessorIds.map((id, next) => [id, next]))

  const views = new Set()
  for (const id of accessorIds) {
    const view = json.accessors[id].bufferView
    if (view !== undefined && view !== null) views.add(view)
  }
  for (const image of json.images ?? []) {
    if (image.bufferView !== undefined) views.add(image.bufferView)
  }

  const viewIds = [...views].sort((a, b) => a - b)
  const viewMap = new Map(viewIds.map((id, next) => [id, next]))

  const parts = []
  let cursor = 0
  json.bufferViews = viewIds.map((id) => {
    const view = json.bufferViews[id]
    const aligned = pad4(cursor)
    if (aligned > cursor) { parts.push(Buffer.alloc(aligned - cursor)); cursor = aligned }

    const start = view.byteOffset ?? 0
    parts.push(bin.subarray(start, start + view.byteLength))
    const next = { ...view, buffer: 0, byteOffset: cursor, byteLength: view.byteLength }
    cursor += view.byteLength
    return next
  })

  const remapAccessor = (index) => (index === undefined || index === null ? index : accessorMap.get(index))

  json.accessors = accessorIds.map((id) => {
    const accessor = { ...json.accessors[id] }
    if (accessor.bufferView !== undefined && accessor.bufferView !== null) {
      accessor.bufferView = viewMap.get(accessor.bufferView)
    }
    return accessor
  })

  for (const mesh of json.meshes ?? []) {
    for (const primitive of mesh.primitives ?? []) {
      if (primitive.indices !== undefined) primitive.indices = remapAccessor(primitive.indices)
      primitive.attributes = Object.fromEntries(
        Object.entries(primitive.attributes ?? {}).map(([key, value]) => [key, remapAccessor(value)])
      )
      const targets = (primitive.targets ?? []).map((target) =>
        Object.fromEntries(Object.entries(target).map(([key, value]) => [key, remapAccessor(value)])))
      if (targets.length) primitive.targets = targets
      else delete primitive.targets
    }
  }
  for (const skin of json.skins ?? []) {
    if (skin.inverseBindMatrices !== undefined) skin.inverseBindMatrices = remapAccessor(skin.inverseBindMatrices)
  }
  for (const animation of json.animations) {
    for (const sampler of animation.samplers ?? []) {
      sampler.input = remapAccessor(sampler.input)
      sampler.output = remapAccessor(sampler.output)
    }
  }
  for (const image of json.images ?? []) {
    if (image.bufferView !== undefined) image.bufferView = viewMap.get(image.bufferView)
  }

  const pruned = Buffer.concat(parts)
  json.buffers = [{ byteLength: pruned.length }]

  return { json, bin: pruned }
}

await mkdir(OUT_DIR, { recursive: true })

let before = 0
let after = 0

for (const model of models) {
  const response = await fetch(`https://static.poly.pizza/${model.uuid}.glb`)
  if (!response.ok) {
    console.error(`${model.id}\tHTTP ${response.status}`)
    process.exitCode = 1
    continue
  }

  const original = Buffer.from(await response.arrayBuffer())
  const { json, bin } = readGlb(original)
  const result = prune(json, bin, model.clips)
  const output = writeGlb(result.json, result.bin)

  await writeFile(join(OUT_DIR, `${model.id}.glb`), output)

  before += original.length
  after += output.length
  console.log(`${model.id.padEnd(9)} ${kb(original.length).padStart(8)} -> ${kb(output.length).padStart(8)}   clips: ${result.json.animations.map((a) => a.name).join(', ')}`)
}

console.log(`\ntotal ${kb(before)} -> ${kb(after)} (${Math.round((1 - after / before) * 100)}% menor)`)
