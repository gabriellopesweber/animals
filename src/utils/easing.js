export const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)

export const easeInCubic = (t) => t * t * t

/** Acelera como a cúbica, mas sem o começo quase parado dela. */
export const easeInQuad = (t) => t * t
