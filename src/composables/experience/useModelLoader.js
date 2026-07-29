import { ref, shallowRef } from 'vue'
import { LoadingManager } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

/** Resolve o caminho contra a base do Vite — em produção o site vive num subcaminho. */
const resolve = (path) => `${import.meta.env.BASE_URL}${path}`.replace(/([^:])\/{2,}/g, '$1/')

/**
 * Busca os .glb e reporta o progresso real para a tela de abertura.
 *
 * O progresso é por **arquivo concluído**, não por bytes: sem `Content-Length`
 * confiável o total em bytes oscila e a barra anda para trás.
 *
 * Carrega tudo de uma vez — são ~1,9 MB no total, e é o que garante que a
 * troca de animal no meio do scroll não engasgue esperando rede.
 */
export const useModelLoader = (animals) => {
  const progress = ref(0)
  const isLoaded = ref(false)
  const error = ref(null)
  const models = shallowRef(new Map())

  const manager = new LoadingManager()
  manager.onProgress = (_url, loaded, total) => {
    progress.value = total ? loaded / total : 0
  }

  const loader = new GLTFLoader(manager)

  const loadAll = async () => {
    try {
      const loaded = await Promise.all(
        animals.map(async (animal) => [animal.id, await loader.loadAsync(resolve(animal.model))]),
      )

      models.value = new Map(loaded)
      progress.value = 1
      isLoaded.value = true
    } catch (cause) {
      error.value = cause
    }

    return models.value
  }

  return { progress, isLoaded, error, models, loadAll }
}
