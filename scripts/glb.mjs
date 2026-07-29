/**
 * Núcleo de manipulação de .glb compartilhado pelos scripts de asset.
 *
 * Um .glb é um cabeçalho seguido de dois blocos: o JSON da cena e o binário com
 * geometria, animação e imagens. Mexer no JSON sem reempacotar o binário deixa
 * o arquivo inconsistente, então tudo passa por `collectGarbage`.
 */
const GLB_MAGIC = 0x46546c67
const CHUNK_JSON = 0x4e4f534a
const CHUNK_BIN = 0x004e4942

export const pad4 = (n) => (n + 3) & ~3

/** O nome real do clipe é o último segmento: `Fish_Armature|Swimming_Fast` -> `Swimming_Fast`. */
export const clipName = (name) => name.split('|').pop()

export const readGlb = (buffer) => {
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength)
  if (view.getUint32(0, true) !== GLB_MAGIC) throw new Error('não é um .glb')

  let offset = 12
  let json = null
  let bin = Buffer.alloc(0)

  while (offset + 8 <= buffer.byteLength) {
    const length = view.getUint32(offset, true)
    const type = view.getUint32(offset + 4, true)
    const data = buffer.subarray(offset + 8, offset + 8 + length)
    if (type === CHUNK_JSON) json = JSON.parse(new TextDecoder().decode(data))
    if (type === CHUNK_BIN) bin = data
    offset += 8 + pad4(length)
  }

  if (!json) throw new Error('glb sem chunk JSON')
  return { json, bin }
}

export const writeGlb = (json, bin) => {
  const jsonChunk = Buffer.from(new TextEncoder().encode(JSON.stringify(json)))
  const jsonPadded = Buffer.concat([jsonChunk, Buffer.alloc(pad4(jsonChunk.length) - jsonChunk.length, 0x20)])
  const binPadded = Buffer.concat([bin, Buffer.alloc(pad4(bin.length) - bin.length)])

  const header = Buffer.alloc(12)
  header.writeUInt32LE(GLB_MAGIC, 0)
  header.writeUInt32LE(2, 4)
  header.writeUInt32LE(12 + 8 + jsonPadded.length + 8 + binPadded.length, 8)

  const chunkHeader = (length, type) => {
    const buffer = Buffer.alloc(8)
    buffer.writeUInt32LE(length, 0)
    buffer.writeUInt32LE(type, 4)
    return buffer
  }

  return Buffer.concat([
    header,
    chunkHeader(jsonPadded.length, CHUNK_JSON),
    jsonPadded,
    chunkHeader(binPadded.length, CHUNK_BIN),
    binPadded,
  ])
}

/**
 * Descarta accessor e bufferView que ninguém mais referencia, remapeia os
 * índices e reempacota o binário só com o que sobrou.
 *
 * Chamar depois de remover animações, imagens ou qualquer coisa que apontava
 * para o binário — é o passo que efetivamente encolhe o arquivo.
 */
export const collectGarbage = (json, bin) => {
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
  for (const animation of json.animations ?? []) {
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

  const remap = (index) => (index === undefined || index === null ? index : accessorMap.get(index))

  json.accessors = accessorIds.map((id) => {
    const accessor = { ...json.accessors[id] }
    if (accessor.bufferView !== undefined && accessor.bufferView !== null) {
      accessor.bufferView = viewMap.get(accessor.bufferView)
    }
    return accessor
  })

  for (const mesh of json.meshes ?? []) {
    for (const primitive of mesh.primitives ?? []) {
      if (primitive.indices !== undefined) primitive.indices = remap(primitive.indices)
      primitive.attributes = Object.fromEntries(
        Object.entries(primitive.attributes ?? {}).map(([key, value]) => [key, remap(value)])
      )
      const targets = (primitive.targets ?? []).map((target) =>
        Object.fromEntries(Object.entries(target).map(([key, value]) => [key, remap(value)])))
      if (targets.length) primitive.targets = targets
      else delete primitive.targets
    }
  }
  for (const skin of json.skins ?? []) {
    if (skin.inverseBindMatrices !== undefined) skin.inverseBindMatrices = remap(skin.inverseBindMatrices)
  }
  for (const animation of json.animations ?? []) {
    for (const sampler of animation.samplers ?? []) {
      sampler.input = remap(sampler.input)
      sampler.output = remap(sampler.output)
    }
  }
  for (const image of json.images ?? []) {
    if (image.bufferView !== undefined) image.bufferView = viewMap.get(image.bufferView)
  }

  const packed = Buffer.concat(parts)
  json.buffers = [{ byteLength: packed.length }]

  return { json, bin: packed }
}

/**
 * Remove imagens, texturas e amostradores, e as referências a eles nos
 * materiais.
 *
 * Serve para medir um modelo **fora do navegador**: o GLTFLoader precisa de DOM
 * para decodificar imagem e explode em Node. Textura não afeta geometria nem
 * esqueleto, então a caixa delimitadora do modelo sem textura é a mesma.
 */
export const stripTextures = (buffer) => {
  const { json, bin } = readGlb(buffer)

  for (const material of json.materials ?? []) {
    delete material.normalTexture
    delete material.occlusionTexture
    delete material.emissiveTexture
    if (material.pbrMetallicRoughness) {
      delete material.pbrMetallicRoughness.baseColorTexture
      delete material.pbrMetallicRoughness.metallicRoughnessTexture
    }
  }

  delete json.images
  delete json.textures
  delete json.samplers

  const cleaned = collectGarbage(json, bin)
  return writeGlb(cleaned.json, cleaned.bin)
}
