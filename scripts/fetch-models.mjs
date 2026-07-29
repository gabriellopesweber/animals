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

import { clipName, collectGarbage, readGlb, writeGlb } from './glb.mjs'
import { models } from './models.manifest.mjs'

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'models')

const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`

/** Escolhe os clipes pedidos, na ordem do manifesto, e os renomeia. */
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

  json.animations = selectClips(json.animations ?? [], model.clips)
  const pruned = collectGarbage(json, bin)
  const output = writeGlb(pruned.json, pruned.bin)

  await writeFile(join(OUT_DIR, `${model.id}.glb`), output)

  before += original.length
  after += output.length
  console.log(`${model.id.padEnd(9)} ${kb(original.length).padStart(8)} -> ${kb(output.length).padStart(8)}   clips: ${pruned.json.animations.map((a) => a.name).join(', ')}`)
}

console.log(`\ntotal ${kb(before)} -> ${kb(after)} (${Math.round((1 - after / before) * 100)}% menor)`)
