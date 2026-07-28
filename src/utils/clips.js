const findBy = (clips, candidates, matches) => {
  for (const candidate of candidates) {
    const wanted = candidate.toLowerCase()
    const found = clips.find((clip) => matches(clip.name?.toLowerCase() ?? '', wanted))
    if (found) return found
  }
  return null
}

/**
 * Escolhe um clipe de animação por ordem de preferência.
 *
 * Os modelos do Quaternius não seguem uma convenção única de nomes
 * (`Idle`, `Idle_2`, `Gallop`, `Run`, `Swim`...), então nunca se busca uma
 * string fixa: tenta-se cada candidato por nome exato, depois por trecho, e
 * no pior caso devolve-se o primeiro clipe — melhor um animal se mexendo
 * errado do que um animal congelado.
 */
export const pickClip = (clips, candidates = []) => {
  if (!clips?.length) return null

  return findBy(clips, candidates, (name, wanted) => name === wanted)
    ?? findBy(clips, candidates, (name, wanted) => name.includes(wanted))
    ?? clips[0]
}
