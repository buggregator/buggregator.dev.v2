import type { Ref } from 'vue'
import type { Wire } from '~/shared/lib/webhooks/wire'

export type PairWire = Wire & { sender: number, id: string }

/**
 * The wires from requests (`data-sender`) to their jobs (`data-job`,
 * `data-sent-by`), measured in the browser, again whenever the box or a card
 * changes its size. Empty before mount and where the jobs are not shown.
 */
export function usePairWires(box: Ref<HTMLElement | null>) {
  const wires = ref<PairWire[]>([])
  let observer: ResizeObserver | null = null

  function measure() {
    const root = box.value
    if (!root) return
    const base = root.getBoundingClientRect()
    const middle = (r: DOMRect) => r.top - base.top + r.height / 2
    const senders = [...root.querySelectorAll<HTMLElement>('[data-sender]')].map(el => el.getBoundingClientRect())
    wires.value = [...root.querySelectorAll<HTMLElement>('[data-job]')].filter(el => el.offsetWidth).map((el) => {
      const job = el.getBoundingClientRect()
      const sender = Number(el.dataset.sentBy)
      const from = senders[sender]!
      return {
        sender,
        id: el.dataset.job!,
        from: { x: from.right - base.left, y: middle(from) },
        to: { x: job.left - base.left, y: middle(job) },
      }
    })
  }

  onMounted(() => {
    if (!box.value) return
    observer = new ResizeObserver(measure)
    observer.observe(box.value)
    box.value.querySelectorAll('[data-sender], [data-job]').forEach(el => observer!.observe(el))
  })
  onUnmounted(() => observer?.disconnect())

  return wires
}
