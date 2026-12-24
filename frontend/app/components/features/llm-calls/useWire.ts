import type { Ref } from 'vue'

export type Wire = { path: string, from: { x: number, y: number }, to: { x: number, y: number } }

/**
 * The line from an answer in the shop's chat to its call in Buggregator.
 * Owns the measuring only: after mount, and again when the stage changes its
 * size (fonts, window, an opened call). `null` until then, on the server too.
 * The caller names both ends and calls `measure` when they change.
 */
export function useWire(stage: Ref<HTMLElement | null>, ends: () => { answer: string, call: string, app: string }) {
  const wire = ref<Wire | null>(null)

  function measure() {
    const root = stage.value
    if (!root) return
    const { answer, call, app } = ends()
    const box = root.getBoundingClientRect()
    const [a, c, p] = [answer, call, app].map(selector => root.querySelector(selector)?.getBoundingClientRect())
    if (!a || !c || !p) return
    const from = { x: a.right - box.left, y: a.top + a.height / 2 - box.top }
    const to = { x: p.left - box.left + 8, y: c.top + c.height / 2 - box.top }
    const middle = (from.x + to.x) / 2
    wire.value = { from, to, path: `M${from.x} ${from.y}C${middle + 20} ${from.y} ${middle - 10} ${to.y} ${to.x} ${to.y}` }
  }

  let observer: ResizeObserver | null = null
  onMounted(() => {
    // Tells the first size at once.
    observer = new ResizeObserver(measure)
    for (const el of [stage.value, ...(stage.value?.children ?? [])]) if (el instanceof HTMLElement) observer.observe(el)
  })
  onBeforeUnmount(() => observer?.disconnect())

  return { wire, measure }
}
