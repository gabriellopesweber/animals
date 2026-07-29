import { onUnmounted } from 'vue'
import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  PCFShadowMap,
  PerspectiveCamera,
  CircleGeometry,
  Mesh,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three'

const MAX_DELTA = 0.1

/**
 * Dona do renderer, da câmera, das luzes e do loop de render — e de mais nada.
 * Não sabe o que é um animal nem o que é scroll: quem quiser mexer na cena a
 * cada quadro se inscreve em `onFrame`.
 *
 * Nenhum objeto do Three vira `ref`: um proxy reativo sobre o grafo da cena
 * custa caro a cada quadro e não serve para nada aqui.
 */
export const useThreeScene = ({ mobile = false } = {}) => {
  const scene = new Scene()
  const camera = new PerspectiveCamera(38, 1, 0.1, 120)
  const callbacks = new Set()

  scene.background = new Color('#101010')
  scene.fog = new Fog('#101010', 9, 26)

  const hemisphere = new HemisphereLight('#ffffff', '#404040', 1.5)
  scene.add(hemisphere)

  const key = new DirectionalLight('#ffffff', 2.4)
  key.position.set(3.5, 6, 4.5)
  scene.add(key)

  const rim = new DirectionalLight('#ffffff', 1.1)
  rim.position.set(-4, 3, -5)
  scene.add(rim)

  const ground = new Mesh(
    new CircleGeometry(7, 48),
    new ShadowMaterial({ opacity: 0.32 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  let renderer = null
  let container = null
  let observer = null
  let last = 0
  let running = false

  const resize = () => {
    if (!renderer || !container) return

    const width = container.clientWidth || 1
    const height = container.clientHeight || 1

    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
  }

  const frame = (now) => {
    const delta = last ? Math.min((now - last) / 1000, MAX_DELTA) : 0
    last = now

    callbacks.forEach((callback) => callback(delta, now / 1000))
    renderer.render(scene, camera)
  }

  const start = () => {
    if (!renderer || running) return
    running = true
    last = 0
    renderer.setAnimationLoop(frame)
  }

  const stop = () => {
    running = false
    renderer?.setAnimationLoop(null)
  }

  const onVisibility = () => {
    if (document.hidden) stop()
    else start()
  }

  const mount = (canvas) => {
    // Mede o próprio canvas, não o pai: ele é `position: fixed; inset: 0`, então
    // o seu tamanho de layout é a viewport. O pai tem a altura da página inteira.
    container = canvas

    renderer = new WebGLRenderer({
      canvas,
      antialias: !mobile,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio ?? 1, mobile ? 1.5 : 2))
    renderer.outputColorSpace = SRGBColorSpace
    renderer.toneMapping = ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05

    if (!mobile) {
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = PCFShadowMap
      key.castShadow = true
      key.shadow.mapSize.set(1024, 1024)
      key.shadow.camera.top = 4
      key.shadow.camera.bottom = -1
      key.shadow.camera.left = -5
      key.shadow.camera.right = 5
      key.shadow.camera.far = 20
      key.shadow.bias = -0.0015
      key.shadow.normalBias = 0.02
    }

    observer = new ResizeObserver(resize)
    observer.observe(container)
    resize()

    document.addEventListener('visibilitychange', onVisibility)
  }

  const onFrame = (callback) => {
    callbacks.add(callback)
    return () => callbacks.delete(callback)
  }

  const dispose = () => {
    stop()
    callbacks.clear()
    observer?.disconnect()
    document.removeEventListener('visibilitychange', onVisibility)

    scene.traverse((node) => {
      node.geometry?.dispose()
      const materials = Array.isArray(node.material) ? node.material : [node.material]
      materials.forEach((material) => {
        if (!material) return
        Object.values(material).forEach((value) => value?.isTexture && value.dispose())
        material.dispose()
      })
    })

    renderer?.dispose()
    renderer = null
  }

  onUnmounted(dispose)

  return { scene, camera, lights: { hemisphere, key, rim }, mount, onFrame, start, stop, dispose }
}
