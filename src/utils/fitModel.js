/** Altura, em unidades de mundo, que um animal deve ocupar em cena. */
export const TARGET_HEIGHT = 2

/**
 * Normaliza um modelo para o palco.
 *
 * Os modelos vêm em escalas que não conversam entre si — o tiranossauro tem
 * 14,7 unidades de altura e a raposa 2,7. Em vez de calibrar cada um à mão,
 * enquadra-se todo mundo na mesma altura e usa-se `presence` para sugerir a
 * diferença de porte sem estourar o enquadramento.
 *
 * `lift` levanta o animal do chão — é o que faz peixe nadar em vez de arrastar
 * a barriga.
 */
export const modelFit = ({ height, minY = 0 }, { presence = 1, lift = 0 } = {}) => {
  if (!(height > 0)) return { scale: 1, offsetY: lift }

  const scale = (TARGET_HEIGHT * presence) / height

  return { scale, offsetY: lift - minY * scale }
}
