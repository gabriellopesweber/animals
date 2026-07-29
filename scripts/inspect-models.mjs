/**
 * Carrega cada .glb no Three, aplica o mesmo `modelFit` que a cena aplica e
 * mostra se o animal cabe no palco — inclusive na pose animada, não só na
 * pose de repouso.
 *
 * É assim que se calibra `presence` e `rotationY` de um animal novo sem ficar
 * adivinhando no navegador. Rodar: `pnpm models:inspect`.
 */
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { AnimationMixer, Box3, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

import { animals } from '../src/data/animals.js'
import { modelFit, STAGE } from '../src/utils/fitModel.js'

/** Quantos instantes do clipe amostrar: a pose de repouso não é a maior. */
const SAMPLES = 24

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const loader = new GLTFLoader()

const parse = (buffer) => new Promise((resolve, reject) => {
  const array = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
  loader.parse(array, '', resolve, reject)
})

const across = (size, rotationY) =>
  Math.abs(size.x * Math.cos(rotationY)) + Math.abs(size.z * Math.sin(rotationY))

console.log(`palco: ${STAGE.width} de largura x ${STAGE.height} de altura, teto em ${STAGE.top}\n`)
console.log('animal     bruto (l x a x p)        escala   largura   altura   topo   cabe?')

let overflow = 0

for (const animal of animals) {
  let gltf
  try {
    gltf = await parse(await readFile(join(ROOT, 'public', animal.model)))
  } catch (error) {
    // Modelo com textura embutida não carrega fora do navegador (o GLTFLoader
    // precisa de DOM para decodificar a imagem). Não é motivo para derrubar o
    // relatório dos outros.
    console.log(`${animal.id.padEnd(10)} não verificável: ${error.message ?? error}`)
    continue
  }

  const model = gltf.scene

  const mixer = new AnimationMixer(model)
  const idle = gltf.animations.find((clip) => clip.name === 'Idle') ?? gltf.animations[0]
  const action = idle && mixer.clipAction(idle)
  action?.play()

  // A maior extensão ao longo do clipe, não só no quadro zero.
  const worst = new Box3().makeEmpty()
  for (let sample = 0; sample < SAMPLES; sample += 1) {
    mixer.setTime((sample / SAMPLES) * (idle?.duration ?? 0))
    model.updateMatrixWorld(true)
    worst.union(new Box3().setFromObject(model))
  }

  const size = worst.getSize(new Vector3())
  const { scale, offsetY } = modelFit(
    { width: size.x, height: size.y, depth: size.z, minY: worst.min.y },
    { rotationY: animal.rotationY, presence: animal.presence, lift: animal.lift },
  )

  const width = across(size, animal.rotationY) * scale
  const height = size.y * scale
  const top = worst.max.y * scale + offsetY
  const fits = width <= STAGE.width + 1e-6
    && height <= STAGE.height + 1e-6
    && top <= STAGE.top + 1e-6
  if (!fits) overflow += 1

  console.log(
    `${animal.id.padEnd(10)} ${size.toArray().map((n) => n.toFixed(1).padStart(5)).join(' x ')}`
    + `   ${scale.toFixed(3).padStart(6)}   ${width.toFixed(2).padStart(6)}   ${height.toFixed(2).padStart(6)}`
    + `   ${top.toFixed(2).padStart(4)}   ${fits ? 'sim' : 'NÃO'}`
  )
}

if (overflow) {
  console.error(`\n${overflow} animal(is) estouram o palco — ajuste \`presence\` ou \`lift\` em src/data/animals.js`)
  process.exitCode = 1
}
