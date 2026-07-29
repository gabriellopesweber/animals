import { AnimationMixer, Box3, Color, Group, Vector3 } from 'three'

import { atHome, openness, passBaton, spreadFor } from '@/utils/choreography'
import { pickClip } from '@/utils/clips'
import { cameraDistance, cameraLookY, modelFit } from '@/utils/fitModel'
import { clamp, damp, lerp } from '@/utils/stageMath'

const IDLE = ['Idle']
const MOVE = ['Move', 'Gallop', 'Run', 'Walk', 'Swim']

const DOLLY = 0.65
const PARALLAX = 0.35

/**
 * A que velocidade, em unidades por segundo, a passada do clipe bate com o
 * deslocamento real. Abaixo disso o bicho patina, acima ele corre em câmera
 * lenta — daí ajustar o `timeScale` em vez de deixar o clipe em 1.
 */
const STRIDE_SPEED = 2.6
const STRIDE_RANGE = { min: 0.35, max: 2.4 }

/**
 * A névoa fecha durante a passagem: quem sai some na bruma em vez de virar
 * fantasma translúcido.
 *
 * Os valores são **deslocamentos em relação à distância da câmera**, não
 * absolutos. A câmera recua muito em telas estreitas — em retrato ela fica a
 * ~17 unidades contra ~6 no desktop —, e com limites fixos a névoa ou engolia
 * a cena inteira ou não fazia nada.
 */
const FOG = { rest: { near: 1, far: 16 }, passing: { near: -1, far: 7 } }

const WHITE = new Color('#ffffff')
const DAYLIGHT = 0.48

/**
 * A paleta de cada animal é noturna. Em vez de manter duas paletas por animal,
 * a versão diurna é a mesma cor puxada para o branco — mesma identidade, outro
 * horário do dia.
 */
const moods = (hex) => {
  const night = new Color(hex)
  return { night, day: night.clone().lerp(WHITE, DAYLIGHT) }
}

const setOpacity = (actor, opacity) => {
  const transparent = opacity < 0.999
  actor.materials.forEach((material) => {
    material.transparent = transparent
    material.opacity = opacity
    material.depthWrite = !transparent
  })
}

/**
 * O palco: monta um ator por animal e, a cada quadro, coloca os dois que
 * importam em cena.
 *
 * A metáfora é uma passagem de bastão — o animal que sai corre para a esquerda
 * e para o fundo, o que entra chega correndo da direita e freia no centro. Tudo
 * é contínuo em `t`, nunca ligado/desligado por seção: o scroll é o eixo do
 * tempo da animação.
 *
 * Só dois modelos ficam visíveis por vez, então o custo não cresce com o
 * número de animais.
 */
export const useAnimalStage = ({ scene, camera, lights, animals, reducedMotion, isDark }) => {
  const root = new Group()
  scene.add(root)

  const actors = []
  const background = new Color()
  const keyColor = new Color()
  const target = new Vector3()

  let displayRaw = 0
  let pointerX = 0
  let pointerY = 0

  const onPointerMove = (event) => {
    pointerX = (event.clientX / globalThis.innerWidth) * 2 - 1
    pointerY = (event.clientY / globalThis.innerHeight) * 2 - 1
  }

  const place = (actor, { x, z, turn, scale, opacity, moving }, delta) => {
    if (!actor) return

    actor.pivot.visible = opacity > 0.01
    actor.pivot.position.set(x, 0, z)
    actor.pivot.rotation.y = actor.animal.rotationY + turn
    actor.pivot.scale.setScalar(scale)

    setOpacity(actor, opacity)

    actor.idle?.setEffectiveWeight(actor.move ? 1 - moving : 1)
    actor.move?.setEffectiveWeight(moving)

    // Casa a passada com o deslocamento real. Sem isto o clipe roda sempre à
    // mesma velocidade e as patas patinam no chão quando a rolagem é lenta —
    // é o detalhe que denuncia animação de brinquedo.
    if (actor.move && delta > 0) {
      const travelled = Math.hypot(x - actor.previous.x, z - actor.previous.z)
      const speed = travelled / delta
      actor.move.timeScale = clamp(speed / STRIDE_SPEED, STRIDE_RANGE.min, STRIDE_RANGE.max)
    }

    actor.previous.set(x, 0, z)
  }

  const build = (models) => {
    animals.forEach((animal) => {
      const gltf = models.get(animal.id)
      if (!gltf) return

      const model = gltf.scene
      const box = new Box3().setFromObject(model)
      const size = box.getSize(new Vector3())
      const center = box.getCenter(new Vector3())
      const { scale, offsetY } = modelFit(
        { width: size.x, height: size.y, depth: size.z, minY: box.min.y },
        { rotationY: animal.rotationY, presence: animal.presence, lift: animal.lift },
      )

      model.position.x = -center.x * scale
      model.position.z = -center.z * scale
      model.position.y = offsetY
      model.scale.setScalar(scale)

      const materials = new Set()
      model.traverse((node) => {
        if (!node.isMesh) return
        node.castShadow = true
        node.frustumCulled = false
        const list = Array.isArray(node.material) ? node.material : [node.material]
        list.forEach((material) => {
          if (!material) return
          // Piso de rugosidade: os modelos vêm de packs diferentes e alguns
          // chegam envernizados, com brilho de plástico no meio de um elenco
          // fosco. Aqui todo mundo reflete a luz do mesmo jeito.
          if (material.roughness !== undefined) material.roughness = Math.max(material.roughness, 0.72)
          if (material.metalness !== undefined) material.metalness = Math.min(material.metalness, 0.05)
          materials.add(material)
        })
      })

      const pivot = new Group()
      pivot.add(model)
      pivot.visible = false
      root.add(pivot)

      const mixer = new AnimationMixer(model)
      const idleClip = pickClip(gltf.animations, IDLE)
      const moveClip = pickClip(gltf.animations, MOVE)

      const play = (clip) => {
        if (!clip) return null
        const action = mixer.clipAction(clip)
        action.play()
        action.setEffectiveWeight(0)
        return action
      }

      actors.push({
        animal,
        pivot,
        mixer,
        idle: play(idleClip),
        move: moveClip === idleClip ? null : play(moveClip),
        materials: [...materials],
        previous: new Vector3(),
        palette: { bg: moods(animal.palette.bg), light: moods(animal.palette.light) },
      })
    })

    if (!reducedMotion?.value) globalThis.addEventListener('pointermove', onPointerMove, { passive: true })

    place(actors[0], atHome(), 0)
  }

  const sync = ({ from, t }, delta, elapsed) => {
    // Amortece a posição contínua, não o `t`: na virada de seção o `t` salta de
    // ~1 para 0 e amortecer esse degrau faria a transição voltar correndo.
    const last = actors.length - 1
    const raw = clamp(from + t, 0, last)
    displayRaw = reducedMotion?.value ? raw : damp(displayRaw, raw, 9, delta)

    const base = clamp(Math.floor(displayRaw), 0, last)
    const local = clamp(displayRaw - base, 0, 1)
    const outgoing = actors[base]
    const incoming = actors[Math.min(base + 1, last)]
    const settled = outgoing === incoming

    actors.forEach((actor) => {
      if (actor !== outgoing && actor !== incoming) actor.pivot.visible = false
    })

    if (settled) {
      place(outgoing, atHome(), delta)
    } else {
      const { leaving, arriving } = passBaton(local, spreadFor(camera.aspect))
      place(outgoing, leaving, delta)
      place(incoming, arriving, delta)
    }

    if (!reducedMotion?.value) {
      const focus = settled ? outgoing : (local < 0.5 ? outgoing : incoming)
      if (focus) {
        focus.pivot.position.y = Math.sin(elapsed * 1.1) * 0.035
        focus.pivot.rotation.y += Math.sin(elapsed * 0.35) * 0.06
      }
    }

    actors.forEach((actor) => actor.mixer.update(delta))

    const open = settled ? 0 : openness(local)
    const drift = reducedMotion?.value ? 0 : PARALLAX

    // Recalculado a cada quadro porque depende da proporção da janela, que muda
    // ao girar o celular ou redimensionar a aba. São duas tangentes.
    const distance = cameraDistance({ fov: camera.fov, aspect: camera.aspect })
    const lookY = cameraLookY(camera.aspect)

    camera.position.set(
      pointerX * drift,
      lookY + 0.25 - pointerY * drift * 0.5 + open * 0.2,
      distance + open * DOLLY,
    )
    camera.lookAt(target.set(0, lookY, 0))

    const mood = isDark?.value === false ? 'day' : 'night'
    const blend = settled ? 0 : local
    background.lerpColors(outgoing.palette.bg[mood], incoming.palette.bg[mood], blend)
    keyColor.lerpColors(outgoing.palette.light[mood], incoming.palette.light[mood], blend)

    scene.background.copy(background)
    scene.fog.color.copy(background)
    scene.fog.near = Math.max(distance + lerp(FOG.rest.near, FOG.passing.near, open), 0.1)
    scene.fog.far = distance + lerp(FOG.rest.far, FOG.passing.far, open)
    lights.key.color.copy(keyColor)
    lights.hemisphere.color.copy(keyColor)
    lights.hemisphere.groundColor.copy(background)
  }

  const dispose = () => {
    globalThis.removeEventListener('pointermove', onPointerMove)
    actors.forEach((actor) => actor.mixer.stopAllAction())
  }

  return { build, sync, dispose }
}
