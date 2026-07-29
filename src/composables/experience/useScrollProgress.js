import { onMounted, onUnmounted, ref, shallowRef } from 'vue'

import { sectionProgress } from '@/utils/stageMath'

/**
 * Traduz o scroll da janela na coreografia do palco.
 *
 * O estado contínuo (`progress`) é um objeto **não reativo** de propósito: ele
 * muda a cada evento de scroll e quem o lê é o loop de render, não o template.
 * Torná-lo reativo faria o Vue re-renderizar a página inteira dezenas de vezes
 * por segundo sem nada mudar na tela.
 *
 * O que é reativo é só `index` — o animal em foco —, que muda umas oito vezes
 * na página inteira e é o que o texto e a navegação leem.
 *
 * A altura da seção é **medida do DOM**, não de `innerHeight`: no mobile a
 * barra de endereço entra e sai e as duas medidas divergem, o que desalinharia
 * o 3D do texto.
 */
export const useScrollProgress = ({ count }) => {
  const progress = { from: 0, to: 0, t: 0, index: 0, global: 0 }
  const index = ref(0)
  const container = shallowRef(null)

  let sectionHeight = 1
  let observer = null

  const measure = () => {
    const height = container.value?.clientHeight ?? 0
    sectionHeight = height > 0 ? height / count : (globalThis.innerHeight || 1)
  }

  const update = () => {
    Object.assign(progress, sectionProgress(globalThis.scrollY ?? 0, sectionHeight, count))
    if (progress.index !== index.value) index.value = progress.index
  }

  const onResize = () => {
    measure()
    update()
  }

  const goTo = (target) => {
    const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    globalThis.scrollTo({
      top: Math.max(target, 0) * sectionHeight,
      behavior: reduced ? 'instant' : 'smooth',
    })
  }

  const onKeydown = (event) => {
    const step = { ArrowDown: 1, PageDown: 1, ArrowRight: 1, ArrowUp: -1, PageUp: -1, ArrowLeft: -1 }[event.key]
    if (!step) return

    event.preventDefault()
    goTo(Math.min(Math.max(index.value + step, 0), count - 1))
  }

  onMounted(() => {
    measure()
    update()

    globalThis.addEventListener('scroll', update, { passive: true })
    globalThis.addEventListener('resize', onResize)
    globalThis.addEventListener('keydown', onKeydown)

    if (container.value) {
      observer = new ResizeObserver(onResize)
      observer.observe(container.value)
    }
  })

  onUnmounted(() => {
    globalThis.removeEventListener('scroll', update)
    globalThis.removeEventListener('resize', onResize)
    globalThis.removeEventListener('keydown', onKeydown)
    observer?.disconnect()
  })

  return { progress, index, container, goTo }
}
