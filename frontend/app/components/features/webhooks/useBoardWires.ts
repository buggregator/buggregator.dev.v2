import type { Ref } from 'vue'
import type { Wire } from '~/shared/lib/webhooks/wire'

// Wires leave the event card a little apart.
const SPREAD = 18

export type RouteWires = { event: Wire, route: Wire }

/**
 * Where the wires of the board run: measured in the browser from the cards
 * (`data-node`), again whenever one changes its size. Empty before mount.
 */
export function useBoardWires(board: Ref<HTMLElement | null>) {
  const wires = ref<RouteWires[]>([])
  let observer: ResizeObserver | null = null

  function measure() {
    const root = board.value
    if (!root) return
    const base = root.getBoundingClientRect()
    const nodes = (name: string) => [...root.querySelectorAll(`[data-node="${name}"]`)].map(el => el.getBoundingClientRect())
    const left = (r: DOMRect) => ({ x: r.left - base.left, y: r.top - base.top + r.height / 2 })
    const right = (r: DOMRect) => ({ x: r.right - base.left, y: r.top - base.top + r.height / 2 })
    const [event] = nodes('event')
    const receivers = nodes('receiver')
    if (!event) return
    wires.value = nodes('route').map((route, i) => {
      const start = right(event)
      return {
        event: { from: { x: start.x, y: start.y + (i - 1) * SPREAD }, to: left(route) },
        route: { from: right(route), to: left(receivers[i]!) },
      }
    })
  }

  onMounted(() => {
    if (!board.value) return
    observer = new ResizeObserver(measure)
    observer.observe(board.value)
    board.value.querySelectorAll('[data-node]').forEach(el => observer!.observe(el))
  })
  onUnmounted(() => observer?.disconnect())

  return wires
}
