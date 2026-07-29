import { easeInQuad, easeOutCubic } from './easing'
import { clamp, lerp } from './stageMath'

/**
 * Onde o animal espera quando está fora de cena, relativo ao centro do palco.
 *
 * O afastamento é generoso nas duas direções porque os dois se cruzam perto do
 * centro, e alguns bicho têm 5 unidades de comprimento: com pouca separação, um
 * atravessa o outro e a cena parece quebrada em vez de povoada.
 */
export const OFFSTAGE = { x: 5.2, z: 4.2 }

/**
 * Quanto do afastamento lateral cabe nesta proporção de tela.
 *
 * Em retrato o quadro é estreito e a saída lateral cheia joga os dois para fora
 * ao mesmo tempo — o palco fica literalmente vazio no meio da transição. Lá a
 * troca acontece mais em profundidade do que de lado.
 */
export const spreadFor = (aspect) => clamp(aspect / 1.6, 0.42, 1)

/**
 * As janelas se **sobrepõem**: o que sai já está de saída quando o que entra
 * aparece. Sem essa sobreposição os dois se movem no mesmo compasso e a cena
 * lê como uma troca mecânica de slides, não como uma passagem de bastão.
 */
const LEAVE = { start: 0, end: 0.72 }
const ARRIVE = { start: 0.22, end: 1 }

/** Quanto o animal gira ao deixar o centro — mostra o flanco, depois a garupa. */
const TURN = 1

/** Só desvanece no fim do caminho; antes disso quem afasta o bicho é a distância. */
const FADE_FROM = 0.7

const stage = (t, { start, end }) => clamp((t - start) / (end - start), 0, 1)

const smoothstep = (from, to, value) => {
  const x = clamp((value - from) / (to - from), 0, 1)
  return x * x * (3 - 2 * x)
}

/**
 * A pose de um animal a uma dada distância de casa (0 = no centro, 1 = fora de
 * cena), do lado `side` (-1 sai pela esquerda, +1 entra pela direita).
 *
 * O caminho é curvo: `z` cresce com o quadrado da distância, então o animal
 * primeiro anda para o lado e só depois se afasta — em vez de deslizar em
 * linha reta para o canto.
 *
 * A escala quase não muda de propósito. Encolher o animal *e* afastá-lo conta
 * a mesma coisa duas vezes; a perspectiva já dá conta, e o resto é a névoa.
 */
const pose = (distance, side, spread) => ({
  x: side * OFFSTAGE.x * spread * distance,
  z: -OFFSTAGE.z * distance * distance,
  turn: side * TURN * distance,
  scale: lerp(1, 0.94, distance),
  opacity: 1 - smoothstep(FADE_FROM, 1, distance),
  // Anda enquanto está longe de casa, para quieto quando chega. É o que
  // sincroniza a passada com o deslocamento em vez de deixar o bicho
  // patinando parado.
  moving: smoothstep(0, 0.22, distance),
})

/**
 * A coreografia da passagem de bastão, em função do progresso `t` (0 a 1) entre
 * dois animais.
 *
 * Quem sai **acelera** para longe (easeIn) e quem entra **desacelera** ao
 * chegar (easeOut) — é o par de curvas que faz a saída parecer partida e a
 * chegada parecer pouso.
 *
 * A saída usa a quadrática, não a cúbica: a cúbica fica tão parada no início
 * que o primeiro terço da rolagem não produzia movimento nenhum na tela.
 */
export const passBaton = (t, spread = 1) => {
  const progress = clamp(t, 0, 1)

  return {
    leaving: pose(easeInQuad(stage(progress, LEAVE)), -1, spread),
    arriving: pose(1 - easeOutCubic(stage(progress, ARRIVE)), 1, spread),
  }
}

/** A pose de repouso: no centro, de frente, parado. */
export const atHome = () => pose(0, -1, 1)

/** O quanto a transição está aberta — 0 nas pontas, 1 com os dois em cena. */
export const openness = (t) => Math.sin(clamp(t, 0, 1) * Math.PI)
