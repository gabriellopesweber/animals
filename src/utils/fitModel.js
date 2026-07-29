/**
 * A caixa que todo animal precisa caber, em unidades de mundo.
 * `top` é o teto do enquadramento da câmera — o que passar disso sai por cima.
 */
export const STAGE = { width: 5.2, height: 2.5, top: 3 }

/**
 * Normaliza um modelo para o palco.
 *
 * Enquadrar só pela altura não serve: o tiranossauro tem 30,9 unidades de
 * comprimento contra 14,7 de altura, e a raposa 5,6 contra 2,7. Ajustado pela
 * altura, o corpo do tiranossauro avança na direção da câmera e estoura o
 * quadro por perspectiva, mesmo estando "do tamanho certo".
 *
 * Então o ajuste é pela **pegada projetada**: gira-se a caixa delimitadora em
 * torno de Y e exige-se que ela caiba tanto na largura quanto na altura do
 * palco. Quem manda é a dimensão mais apertada.
 *
 * `presence` é **quanto do palco o animal reivindica**, de 0 a 1 — não um
 * multiplicador livre. Acima de 1 ele estouraria justamente o enquadramento
 * que esta função existe para garantir, então fica limitado no teto.
 *
 * `lift` levanta o animal do chão — é o que faz peixe nadar em vez de arrastar
 * a barriga.
 */
export const modelFit = (
  { width = 0, height, depth = 0, minY = 0 },
  { rotationY = 0, presence = 1, lift = 0 } = {},
) => {
  if (!(height > 0)) return { scale: 1, offsetY: lift }

  const across = Math.abs(width * Math.cos(rotationY)) + Math.abs(depth * Math.sin(rotationY))

  const byHeight = STAGE.height / height
  const byWidth = across > 0 ? STAGE.width / across : Infinity
  const claim = Math.min(Math.max(presence, 0.1), 1)
  const scale = Math.min(byHeight, byWidth) * claim

  return { scale, offsetY: lift - minY * scale }
}

/**
 * A que distância a câmera precisa estar para o palco inteiro caber.
 *
 * Sem isto o enquadramento só funciona na proporção em que foi calibrado: num
 * celular em retrato o campo de visão horizontal encolhe e o animal, que cabia
 * folgado no desktop, sai pelas laterais.
 */
export const cameraDistance = ({ fov, aspect, margin }) => {
  const half = Math.tan((fov * Math.PI) / 360)
  const safeAspect = Math.max(aspect, 0.1)

  // Em retrato quem limita é a largura e sobra altura de sobra — folga demais
  // só deixaria o animal pequeno no meio de um vazio.
  margin ??= safeAspect < 1 ? 1.05 : 1.18

  return Math.max(
    (STAGE.height * margin) / 2 / half,
    (STAGE.width * margin) / 2 / (half * safeAspect),
  )
}

/**
 * Onde a câmera mira, em altura.
 *
 * Em retrato a legenda ocupa a parte de baixo da tela, então a mira desce para
 * o animal subir no quadro e os dois pararem de disputar o mesmo espaço.
 */
export const cameraLookY = (aspect) => (aspect < 1 ? 0.45 : 1.15)
