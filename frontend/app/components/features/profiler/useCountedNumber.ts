import type { Ref } from 'vue'

const DURATION_MS = 500

/**
 * A number that runs to its new value in half a second, as the bars do. The
 * server and the first render show the value itself; with reduced motion it
 * changes at once.
 */
export function useCountedNumber(value: Ref<number>) {
  const shown = ref(value.value)
  let frame = 0

  watch(value, (to) => {
    cancelAnimationFrame(frame)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shown.value = to
      return
    }
    const from = shown.value
    const start = performance.now()
    const step = (now: number) => {
      const left = 1 - Math.min(1, Math.max(0, now - start) / DURATION_MS)
      shown.value = to + (from - to) * left ** 3
      if (left > 0) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  })

  onBeforeUnmount(() => cancelAnimationFrame(frame))
  return shown
}
