export const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

export const lerp = (a, b, t) => a + (b - a) * t

/**
 * Interpolação exponencial independente de framerate: aplicar o mesmo `lambda`
 * em dois passos de `dt/2` dá exatamente o mesmo resultado que um passo de `dt`.
 */
export const damp = (current, target, lambda, dt) =>
  lerp(current, target, 1 - Math.exp(-lambda * dt))

/**
 * Traduz a posição de scroll na coreografia do palco.
 *
 * Com `count` seções de uma viewport de altura cada, o scroll percorre
 * `count - 1` viewports. `from`/`to` são os dois animais em cena e `t` é o
 * quanto a transição entre eles já avançou (0 = `from` em foco, 1 = `to`).
 */
export const sectionProgress = (scrollY, viewportHeight, count) => {
  const last = Math.max(count - 1, 0)

  if (last === 0 || viewportHeight <= 0) {
    return { from: 0, to: 0, t: 0, index: 0, global: 0 }
  }

  const raw = clamp(scrollY / viewportHeight, 0, last)
  const from = Math.min(Math.floor(raw), last)

  return {
    from,
    to: Math.min(from + 1, last),
    t: raw - from,
    index: Math.round(raw),
    global: raw / last,
  }
}
