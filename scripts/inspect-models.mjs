/**
 * Carrega cada .glb de public/models/ no Three e imprime clipes, caixa
 * delimitadora e o `scale` que normaliza a altura.
 *
 * É como se acha o `scale` e o `offsetY` de um animal novo sem ficar
 * adivinhando no navegador. Rodar: `pnpm models:inspect`.
 */
import { readdir, readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Box3, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

/** Altura que um animal deve ocupar em cena, em unidades do mundo. */
const TARGET_HEIGHT = 2

const MODELS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'models')

const loader = new GLTFLoader()

const parse = (buffer) => new Promise((resolve, reject) => {
  const array = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
  loader.parse(array, '', resolve, reject)
})

const files = (await readdir(MODELS_DIR)).filter((file) => file.endsWith('.glb'))

console.log('modelo     altura  largura  profund.   minY   scale sugerido   clipes')

for (const file of files.sort()) {
  const id = file.replace('.glb', '')

  try {
    const gltf = await parse(await readFile(join(MODELS_DIR, file)))
    const box = new Box3().setFromObject(gltf.scene)
    const size = box.getSize(new Vector3())
    const scale = TARGET_HEIGHT / size.y

    console.log(
      `${id.padEnd(10)} ${size.y.toFixed(2).padStart(6)} ${size.x.toFixed(2).padStart(8)} `
      + `${size.z.toFixed(2).padStart(8)} ${box.min.y.toFixed(2).padStart(6)} `
      + `${scale.toFixed(3).padStart(14)}   ${gltf.animations.map((a) => a.name).join(', ')}`
    )
  } catch (error) {
    console.error(`${id.padEnd(10)} FALHOU: ${error.message ?? error}`)
    process.exitCode = 1
  }
}
